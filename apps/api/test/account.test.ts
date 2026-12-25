import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { approximateCoord } from "@pbs/domain";
import { setupApp, completeRental, publishListing } from "./helpers";
import { totpCode } from "../src/lib/totp";
import { TokenService } from "../src/lib/auth";

let t: Awaited<ReturnType<typeof setupApp>>;
let geo: Awaited<ReturnType<typeof t.seedGeo>>;
type User = Awaited<ReturnType<typeof t.login>>;
beforeAll(async () => { t = await setupApp(); geo = await t.seedGeo(); });
afterAll(async () => { await t.app.close(); await t.db.$disconnect(); });

const call = (method: "GET" | "POST" | "PUT" | "DELETE", url: string, u?: { auth: Record<string, string> }, payload?: object) =>
  t.app.inject({ method, url, headers: u?.auth, ...(payload ? { payload } : {}) });
async function signIn(phone: string, mfaCode?: string) {
  await call("POST", "/v1/auth/otp/request", undefined, { phone });
  const r = await call("POST", "/v1/auth/otp/verify", undefined, { phone, code: t.otp.outbox.get(phone)!, ...(mfaCode ? { mfaCode } : {}) });
  return { status: r.statusCode, body: r.json(), auth: { authorization: `Bearer ${r.json().accessToken}` } };
}

describe("sessions", () => {
  it("stops an access token at once after logout, and refuses a token with no session", async () => {
    const u = await t.login();
    expect((await call("GET", "/v1/me", u)).statusCode).toBe(200);
    await call("POST", "/v1/auth/logout", undefined, { refreshToken: u.refreshToken });
    expect((await call("GET", "/v1/me", u)).statusCode).toBe(401);
    const bare = await new TokenService(t.cfg.JWT_SECRET, 30).sign({ id: u.id, roles: ["ADMIN"] });
    expect((await call("GET", "/v1/me", { auth: { authorization: `Bearer ${bare}` } })).statusCode).toBe(401);
  });
  it("stops a blocked user's access token at once", async () => {
    const admin = await t.login({ roles: ["ADMIN"] }), u = await t.login();
    await call("POST", `/v1/admin/users/${u.id}/block`, admin, { blocked: true, reason: "Test block" });
    expect((await call("GET", "/v1/me", u)).statusCode).toBe(401);
  });
  it("keeps one session through refresh and refuses the old refresh token", async () => {
    const u = await t.login();
    const r = (await call("POST", "/v1/auth/refresh", undefined, { refreshToken: u.refreshToken })).json();
    expect((await call("POST", "/v1/auth/refresh", undefined, { refreshToken: u.refreshToken })).statusCode).toBe(401);
    const items = (await call("GET", "/v1/me/sessions", { auth: { authorization: `Bearer ${r.accessToken}` } })).json().items;
    expect(items).toHaveLength(1);
    expect(items[0].current).toBe(true);
  });
  it("lists devices, signs out one or all others, and never touches another person's", async () => {
    const u = await t.login(), other = await t.login();
    const second = await signIn(u.phone), third = await signIn(u.phone);
    const items = (await call("GET", "/v1/me/sessions", u)).json().items as { id: string; current: boolean }[];
    expect(items).toHaveLength(3);
    const mine = items.find((s) => s.current)!.id;
    expect((await call("DELETE", `/v1/me/sessions/${mine}`, other)).statusCode).toBe(404);
    expect((await call("POST", "/v1/me/sessions/revoke-others", u)).json().revoked).toBe(2);
    expect((await call("GET", "/v1/me", second)).statusCode).toBe(401);
    expect((await call("GET", "/v1/me", third)).statusCode).toBe(401);
    expect((await call("GET", "/v1/me", u)).statusCode).toBe(200);
    expect((await call("GET", "/v1/me", other)).statusCode).toBe(200);
  });
});

describe("recovery codes", () => {
  it("let a user in once each, only for their own account, and are stored hashed", async () => {
    const enable = async (u: User) => {
      const { secret } = (await call("POST", "/v1/me/mfa/setup", u)).json();
      return { secret, codes: (await call("POST", "/v1/me/mfa/enable", u, { code: totpCode(secret) })).json().recoveryCodes as string[] };
    };
    const u = await t.login(), other = await t.login();
    const a = await enable(u), b = await enable(other);
    expect(new Set(a.codes).size).toBe(8);
    expect(JSON.stringify(await t.db.mfaRecoveryCode.findMany({ where: { userId: u.id } }))).not.toContain(a.codes[0]!.replace("-", ""));

    expect((await signIn(u.phone, b.codes[0])).status).toBe(400);
    const ok = await signIn(u.phone, a.codes[0]!.toLowerCase().replace("-", ""));
    expect(ok.status).toBe(200);
    expect((await signIn(u.phone, a.codes[0])).status).toBe(400);
    expect((await call("GET", "/v1/me", ok)).json().mfa).toMatchObject({ enabled: true, thisSession: true, recoveryCodesLeft: 7 });

    const renewed = (await call("POST", "/v1/me/mfa/recovery-codes", ok, { code: totpCode(a.secret) })).json().recoveryCodes as string[];
    expect(renewed).toHaveLength(8);
    expect(await t.db.mfaRecoveryCode.count({ where: { userId: u.id } })).toBe(8);
  });
});

describe("last admin", () => {
  it("cannot be deleted, blocked or demoted while no other active admin exists", async () => {
    await t.db.userRole.deleteMany({ where: { role: "ADMIN" } });
    const a = await t.login({ roles: ["ADMIN"] });
    const del = await call("DELETE", "/v1/me", a, { confirm: "DELETE" });
    expect(del.statusCode).toBe(409);
    expect((await t.db.user.findUniqueOrThrow({ where: { id: a.id } })).deletedAt).toBeNull();

    const b = await t.login({ roles: ["ADMIN"] });
    // Both try to demote the other at the same time: exactly one admin must be left.
    await Promise.all([call("PUT", `/v1/admin/users/${b.id}/roles`, a, { roles: ["USER"] }), call("PUT", `/v1/admin/users/${a.id}/roles`, b, { roles: ["USER"] })]);
    expect(await t.db.userRole.count({ where: { role: "ADMIN" } })).toBe(1);
  });
});

describe("personal data copy", () => {
  it("holds the person's own data and nothing about other people or staff notes", async () => {
    const mod = await t.login({ roles: ["MODERATOR"] }), support = await t.login({ roles: ["SUPPORT"] });
    const owner = await t.login({ name: "Owner Person" }), buyer = await t.login({ name: "Buyer Person" });
    const id = await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id));
    const enq = (await call("POST", `/v1/properties/${id}/enquiries`, buyer, { message: "Buyer private question", shareMyPhone: true })).json();
    await call("POST", `/v1/conversations/${enq.conversationId}/messages`, owner, { body: "Owner answer" });
    const ticket = (await call("POST", "/v1/support/tickets", owner, { category: "GENERAL", subject: "Help please", message: "I need some help here" })).json();
    await call("POST", `/v1/tickets/${ticket.id}/messages`, support, { body: "Staff only remark", internal: true });

    expect((await call("GET", "/v1/me/export")).statusCode).toBe(401);
    const r = await call("GET", "/v1/me/export", owner);
    expect(r.statusCode).toBe(200);
    expect(r.headers["content-disposition"]).toContain("attachment");
    const d = r.json();
    expect(d.profile.phone).toBe(owner.phone);
    expect(d.listings[0].address).toBe("12 Private Street");
    expect(d.messagesSent.map((m: { body: string }) => m.body)).toEqual(["Owner answer"]);
    expect(d.supportTickets).toHaveLength(1);
    for (const secret of ["Buyer private question", "Buyer Person", buyer.phone, "Staff only remark", "storageKey", "mfaSecret", "refreshTokenHash"]) expect(r.body).not.toContain(secret);
  });
});

describe("map search", () => {
  const ids = async (qs: string) => ((await call("GET", `/v1/search?pageSize=50&${qs}`)).json().items as { id: string }[]).map((x) => x.id);
  it("answers from the rounded location, so a shrinking box cannot find the exact address", async () => {
    const mod = await t.login({ roles: ["MODERATOR"] }), owner = await t.login();
    const lat = 13.0034567, lng = 80.2567891; // exact, private
    const id = await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id, { lat, lng }));
    const box = (a: number, b: number, s: number) => `bbox=${(b - s).toFixed(5)},${(a - s).toFixed(5)},${(b + s).toFixed(5)},${(a + s).toFixed(5)}`;
    expect(await ids(box(lat, lng, 0.0005))).not.toContain(id); // tight around the real address: nothing
    expect(await ids(box(approximateCoord(lat), approximateCoord(lng), 0.0005))).toContain(id); // tight around the public point: found
  });
  it("finds listings within a radius and validates the input", async () => {
    const mod = await t.login({ roles: ["MODERATOR"] }), owner = await t.login();
    const near = await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.adyar.id));
    const far = await publishListing(t.app, owner, mod, completeRental(geo.city.id, geo.velachery.id, { lat: 12.98, lng: 80.218 }));
    const two = await ids("near=13.00,80.26&radiusKm=2"), ten = await ids("near=13.00,80.26&radiusKm=10");
    expect(two).toContain(near); expect(two).not.toContain(far);
    expect(ten).toEqual(expect.arrayContaining([near, far]));
    expect((await call("GET", "/v1/search?near=13,80&radiusKm=500")).statusCode).toBe(400);
    expect((await call("GET", "/v1/search?near=here")).statusCode).toBe(400);
  });
});
