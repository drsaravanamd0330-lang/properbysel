import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setupApp, completeRental, publishListing } from "./helpers";
import { totpCode, base32Decode, base32Encode } from "../src/lib/totp";
import { deliverPending } from "../src/lib/notify";
import { MetaWhatsAppChannel, ExpoPushChannel } from "../src/lib/channels";
import { loadConfig, UnsafeConfigError } from "../src/config";

let t: Awaited<ReturnType<typeof setupApp>>;
let geo: Awaited<ReturnType<typeof t.seedGeo>>;

beforeAll(async () => { t = await setupApp({ STAFF_MFA_REQUIRED: "true", FREE_LISTING_ALLOWANCE: "2" }); geo = await t.seedGeo(); });
afterAll(async () => { await t.app.close(); await t.db.$disconnect(); });

async function reLogin(phone: string, mfaCode?: string) {
  await t.app.inject({ method: "POST", url: "/v1/auth/otp/request", payload: { phone } });
  return t.app.inject({ method: "POST", url: "/v1/auth/otp/verify", payload: { phone, code: t.otp.outbox.get(phone)!, ...(mfaCode ? { mfaCode } : {}) } });
}

describe("TOTP", () => {
  it("matches the RFC 6238 SHA-1 test vector", () => {
    const secret = base32Encode(Buffer.from("12345678901234567890"));
    expect(base32Decode(secret).toString()).toBe("12345678901234567890");
    expect(totpCode(secret, 59_000)).toBe("287082");
    expect(totpCode(secret, 1111111109_000)).toBe("081804");
  });
  it("production refuses to switch staff MFA off or use dev notification channels", () => {
    const base = { APP_ENV: "production", DATABASE_URL: "x", JWT_SECRET: "x".repeat(48), OTP_PROVIDER: "msg91", STORAGE_PROVIDER: "s3", PAYMENT_PROVIDER: "razorpay", EMAIL_PROVIDER: "none", SMS_PROVIDER: "none", WHATSAPP_PROVIDER: "none", PUSH_PROVIDER: "none" };
    expect(() => loadConfig(base as NodeJS.ProcessEnv)).not.toThrow();
    expect(loadConfig({ ...base, STAFF_MFA_REQUIRED: "", FREE_LISTING_ALLOWANCE: "" } as NodeJS.ProcessEnv)).toMatchObject({ STAFF_MFA_REQUIRED: "true", FREE_LISTING_ALLOWANCE: 3 });
    expect(() => loadConfig({ ...base, STAFF_MFA_REQUIRED: "false" } as NodeJS.ProcessEnv)).toThrow(UnsafeConfigError);
    expect(() => loadConfig({ ...base, EMAIL_PROVIDER: "dev" } as NodeJS.ProcessEnv)).toThrow(UnsafeConfigError);
  });
});

describe("staff two-step verification", () => {
  it("withholds staff tools until an authenticator app is set up and used at sign-in", async () => {
    const mod = await t.login({ roles: ["MODERATOR"] });
    const blocked = await t.app.inject({ method: "GET", url: "/v1/admin/listings", headers: mod.auth });
    expect(blocked.statusCode).toBe(403);
    expect(blocked.json().error.code).toBe("MFA_REQUIRED");
    const me = (await t.app.inject({ method: "GET", url: "/v1/me", headers: mod.auth })).json();
    expect(me.lockedStaffRoles).toContain("MODERATOR");

    const setup = (await t.app.inject({ method: "POST", url: "/v1/me/mfa/setup", headers: mod.auth })).json();
    expect(setup.otpauthUri).toMatch(/^otpauth:\/\/totp\//);
    expect((await t.app.inject({ method: "POST", url: "/v1/me/mfa/enable", headers: mod.auth, payload: { code: "000000" === totpCode(setup.secret) ? "111111" : "000000" } })).statusCode).toBe(400);
    const en = await t.app.inject({ method: "POST", url: "/v1/me/mfa/enable", headers: mod.auth, payload: { code: totpCode(setup.secret) } });
    expect(en.json().enabled).toBe(true);
    const stored = await t.db.user.findUniqueOrThrow({ where: { id: mod.id } });
    expect(stored.mfaSecret).not.toContain(setup.secret); // encrypted at rest

    const noCode = await reLogin(mod.phone);
    expect(noCode.statusCode).toBe(401);
    expect(noCode.json().error.code).toBe("MFA_REQUIRED");
    const ok = await reLogin(mod.phone, totpCode(setup.secret)); // same SMS code still valid: it was not consumed
    expect(ok.statusCode).toBe(200);
    const auth = { authorization: `Bearer ${ok.json().accessToken}` };
    expect((await t.app.inject({ method: "GET", url: "/v1/admin/listings", headers: auth })).statusCode).toBe(200);
    // refresh keeps the MFA status of the session
    const rr = (await t.app.inject({ method: "POST", url: "/v1/auth/refresh", payload: { refreshToken: ok.json().refreshToken } })).json();
    expect((await t.app.inject({ method: "GET", url: "/v1/admin/listings", headers: { authorization: `Bearer ${rr.accessToken}` } })).statusCode).toBe(200);
    // staff cannot switch it off while it is required
    expect((await t.app.inject({ method: "POST", url: "/v1/me/mfa/disable", headers: auth, payload: { code: totpCode(setup.secret) } })).statusCode).toBe(409);
  });
});

async function mfaStaff(roles: string[]) {
  const u = await t.login({ roles });
  const s = (await t.app.inject({ method: "POST", url: "/v1/me/mfa/setup", headers: u.auth })).json();
  await t.app.inject({ method: "POST", url: "/v1/me/mfa/enable", headers: u.auth, payload: { code: totpCode(s.secret) } });
  const r = await reLogin(u.phone, totpCode(s.secret));
  return { ...u, auth: { authorization: `Bearer ${r.json().accessToken}` } };
}

describe("listing allowance and RERA", () => {
  it("blocks a third active listing on the free allowance and explains how to upgrade", async () => {
    const mod = await mfaStaff(["MODERATOR"]);
    const owner = await t.login();
    await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id));
    await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id));
    const id = (await t.app.inject({ method: "POST", url: "/v1/listings", headers: owner.auth, payload: completeRental(geo.city.id, geo.adyar.id) })).json().id;
    const s = await t.app.inject({ method: "POST", url: `/v1/listings/${id}/submit`, headers: owner.auth });
    expect(s.statusCode).toBe(402);
    expect(s.json().error.code).toBe("LISTING_LIMIT");
    expect((await t.app.inject({ method: "GET", url: "/v1/me/listing-allowance", headers: owner.auth })).json()).toMatchObject({ limit: 2, used: 2, remaining: 0 });
  });

  it("requires a RERA number from builders selling homes and shows it publicly", async () => {
    const mod = await mfaStaff(["MODERATOR"]);
    const builder = await t.login();
    const payload = completeRental(geo.city.id, geo.adyar.id, { advertiserType: "BUILDER", transaction: "SALE", rentPaise: undefined, pricePaise: 750000000 });
    const id = (await t.app.inject({ method: "POST", url: "/v1/listings", headers: builder.auth, payload })).json().id;
    const s = await t.app.inject({ method: "POST", url: `/v1/listings/${id}/submit`, headers: builder.auth });
    expect(s.statusCode).toBe(422);
    expect(s.json().error.details.map((d: { path: string }) => d.path)).toContain("reraNumber");
    expect((await t.app.inject({ method: "PATCH", url: `/v1/listings/${id}`, headers: builder.auth, payload: { reraNumber: "x" } })).statusCode).toBe(400);
    await t.app.inject({ method: "PATCH", url: `/v1/listings/${id}`, headers: builder.auth, payload: { reraNumber: "tn/01/building/0123/2025" } });
    expect((await t.app.inject({ method: "POST", url: `/v1/listings/${id}/submit`, headers: builder.auth })).statusCode).toBe(200);
    await t.app.inject({ method: "POST", url: `/v1/admin/listings/${id}/decision`, headers: mod.auth, payload: { decision: "APPROVE" } });
    const pub = (await t.app.inject({ method: "GET", url: `/v1/properties/${id}` })).json();
    expect(pub.reraNumber).toBe("TN/01/BUILDING/0123/2025");
  });
});

describe("notifications", () => {
  it("queues opted-in channels, records consent and never reports a simulated send as sent", async () => {
    const mod = await mfaStaff(["MODERATOR"]);
    const owner = await t.login();
    const buyer = await t.login();
    await t.app.inject({ method: "PATCH", url: "/v1/me", headers: owner.auth, payload: { name: "Owner Ops", email: "owner@example.com" } });
    await t.app.inject({ method: "POST", url: "/v1/me/push-tokens", headers: owner.auth, payload: { token: `ExponentPushToken[${owner.id}]`, platform: "android" } });
    const put = await t.app.inject({ method: "PUT", url: "/v1/me/notification-preferences", headers: owner.auth, payload: { channels: { EMAIL: true, WHATSAPP: true } } });
    expect(put.statusCode).toBe(200);
    expect(await t.db.consent.count({ where: { userId: owner.id, purpose: { startsWith: "NOTIFY_" } } })).toBe(2);
    const prefs = (await t.app.inject({ method: "GET", url: "/v1/me/notification-preferences", headers: owner.auth })).json();
    expect(prefs.channels).toMatchObject({ EMAIL: true, WHATSAPP: true, SMS: false, PUSH: true });

    const id = await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id));
    await t.app.inject({ method: "POST", url: `/v1/properties/${id}/enquiries`, headers: buyer.auth, payload: { message: "Is this still available for May?" } });
    const queued = await t.db.notificationDelivery.findMany({ where: { userId: owner.id, type: "NEW_ENQUIRY" } });
    expect(queued.map((d) => d.channel).sort()).toEqual(["EMAIL", "PUSH", "WHATSAPP"]);

    await t.db.notificationTemplate.upsert({ where: { type_channel: { type: "NEW_ENQUIRY", channel: "EMAIL" } }, create: { type: "NEW_ENQUIRY", channel: "EMAIL", subject: "Hi {{name}}: {{title}}", body: "{{body}} {{link}}" }, update: {} });
    await deliverPending(t.db, t.channels, { webOrigin: "https://example.test" });
    const after = await t.db.notificationDelivery.findMany({ where: { userId: owner.id, type: "NEW_ENQUIRY" } });
    expect(after.every((d) => d.status === "SIMULATED")).toBe(true);
    const mail = (t.channels.EMAIL as unknown as { outbox: { to: string; subject: string; body: string }[] }).outbox.find((m) => m.to === "owner@example.com" && m.subject.startsWith("Hi"));
    expect(mail?.subject).toBe("Hi Owner Ops: New enquiry");
    expect(mail?.body).toContain("https://example.test/dashboard/inbox/");
  });

  it("WhatsApp without an approved template is skipped; Expo drops unregistered devices", async () => {
    const calls: unknown[] = [];
    const wa = new MetaWhatsAppChannel("123", "tok", "v26.0", (async (_u: string, init: RequestInit) => { calls.push(JSON.parse(String(init.body))); return new Response(JSON.stringify({ messages: [{ id: "wamid.1" }] })); }) as typeof fetch);
    expect((await wa.send({ to: "+919800000000", subject: "s", body: "b" })).status).toBe("SKIPPED");
    expect(await wa.send({ to: "+919800000000", subject: "s", body: "b", providerTemplateId: "new_enquiry", vars: { name: "A" } })).toEqual({ status: "SENT", providerRef: "wamid.1" });
    expect(calls[0]).toMatchObject({ messaging_product: "whatsapp", to: "919800000000", type: "template", template: { name: "new_enquiry" } });
    const push = new ExpoPushChannel(undefined, (async () => new Response(JSON.stringify({ data: [{ status: "error", details: { error: "DeviceNotRegistered" } }] }))) as unknown as typeof fetch);
    const r = await push.send({ to: ["ExponentPushToken[x]"], subject: "s", body: "b" });
    expect(r).toMatchObject({ status: "FAILED", invalidTokens: ["ExponentPushToken[x]"] });
  });
});

describe("support tickets and grievances", () => {
  it("grievance gets deadlines; staff notes stay internal; requester sees replies; others cannot see it", async () => {
    const user = await t.login();
    const other = await t.login();
    const support = await mfaStaff(["SUPPORT"]);
    const c = await t.app.inject({ method: "POST", url: "/v1/support/tickets", headers: user.auth, payload: { category: "GRIEVANCE", subject: "Listing used my photos", message: "Someone copied my flat photos into their ad." } });
    expect(c.statusCode).toBe(201);
    const tk = c.json();
    expect(new Date(tk.ackDueAt).getTime() - Date.now()).toBeLessThanOrEqual(24 * 3600_000);
    expect(new Date(tk.resolveDueAt).getTime() - Date.now()).toBeGreaterThan(14 * 24 * 3600_000);
    expect((await t.app.inject({ method: "GET", url: `/v1/tickets/${tk.id}`, headers: other.auth })).statusCode).toBe(404);
    expect((await t.app.inject({ method: "GET", url: "/v1/admin/tickets", headers: user.auth })).statusCode).toBe(403);
    const q = (await t.app.inject({ method: "GET", url: "/v1/admin/tickets?category=GRIEVANCE", headers: support.auth })).json();
    expect(q.items.find((x: { id: string }) => x.id === tk.id)?.priority).toBe(1);
    await t.app.inject({ method: "POST", url: `/v1/tickets/${tk.id}/messages`, headers: support.auth, payload: { body: "Checked: duplicate photos confirmed", internal: true } });
    await t.app.inject({ method: "POST", url: `/v1/tickets/${tk.id}/messages`, headers: support.auth, payload: { body: "Thanks, we are reviewing the listing now." } });
    const mine = (await t.app.inject({ method: "GET", url: `/v1/tickets/${tk.id}`, headers: user.auth })).json();
    expect(mine.messages.map((m: { body: string }) => m.body)).toEqual(["Someone copied my flat photos into their ad.", "Thanks, we are reviewing the listing now."]);
    expect(mine.status).toBe("IN_PROGRESS");
    expect(mine.acknowledgedAt).toBeTruthy();
    expect(await t.db.notification.count({ where: { userId: user.id, type: "TICKET_REPLY" } })).toBe(1);
  });
});

describe("admin configuration and exports", () => {
  it("admin manages cities, plans and verifications; exports are CSV without phone numbers and are audited", async () => {
    const admin = await mfaStaff(["ADMIN", "MODERATOR"]);
    const c = await t.app.inject({ method: "POST", url: "/v1/admin/cities", headers: admin.auth, payload: { name: "Coimbatore", state: "Tamil Nadu", isActive: false } });
    expect(c.statusCode).toBe(201);
    const loc = await t.app.inject({ method: "POST", url: `/v1/admin/cities/${c.json().id}/localities`, headers: admin.auth, payload: { name: "RS Puram", postcodes: ["641002"] } });
    expect(loc.json().slug).toBe("rs-puram");
    const plan = await t.db.plan.create({ data: { code: `TEST_${Date.now()}`, name: "Test plan", description: "A plan for tests only", kind: "FEATURED_LISTING", pricePaise: 10000n, durationDays: 7 } });
    const p = await t.app.inject({ method: "PATCH", url: `/v1/admin/plans/${plan.id}`, headers: admin.auth, payload: { pricePaise: 19900, isActive: false } });
    expect(p.json().pricePaise).toBe(19900);
    const owner = await t.login();
    const lid = await publishListing(t.app, owner, admin, completeRental(geo.city.id, geo.velachery.id));
    const v = await t.app.inject({ method: "POST", url: "/v1/admin/verifications", headers: admin.auth, payload: { kind: "PROPERTY_VISITED", listingId: lid, note: "Visited on 5 Dec, matches photos" } });
    expect(v.statusCode).toBe(201);
    expect((await t.app.inject({ method: "GET", url: `/v1/properties/${lid}` })).json().verifications).toHaveLength(1);
    const ex = await t.app.inject({ method: "GET", url: "/v1/admin/exports/listings", headers: admin.auth });
    expect(ex.headers["content-type"]).toContain("text/csv");
    expect(ex.body).not.toMatch(/\+91\d{10}/);
    expect(ex.body).not.toContain("Private Street");
    expect(await t.db.auditLog.count({ where: { action: "EXPORT", actorId: admin.id } })).toBe(1);
    const sup = await mfaStaff(["SUPPORT"]);
    expect((await t.app.inject({ method: "GET", url: "/v1/admin/exports/orders", headers: sup.auth })).statusCode).toBe(403);
  });
});
