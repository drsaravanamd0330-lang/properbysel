import { describe, it, expect, beforeAll, afterAll } from "vitest";
import sharp from "sharp";
import { setupApp, completeRental, publishListing } from "./helpers";

let t: Awaited<ReturnType<typeof setupApp>>;
let geo: Awaited<ReturnType<typeof t.seedGeo>>;
type User = Awaited<ReturnType<typeof t.login>>;
let owner: User, other: User, mod: User, admin: User;
beforeAll(async () => {
  t = await setupApp(); geo = await t.seedGeo();
  owner = await t.login(); other = await t.login(); mod = await t.login({ roles: ["MODERATOR"] }); admin = await t.login({ roles: ["ADMIN"] });
});
afterAll(async () => { await t.app.close(); await t.db.$disconnect(); });

const call = (method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", url: string, u?: { auth: Record<string, string> }, payload?: object) =>
  t.app.inject({ method, url, headers: u?.auth, ...(payload ? { payload } : {}) });
const rental = (extra: Record<string, unknown> = {}) => completeRental(geo.city.id, geo.adyar.id, extra);
const draft = async (extra: Record<string, unknown> = {}) => (await call("POST", "/v1/listings", owner, rental(extra))).json().id as string;
async function upload(id: string, kind: "media" | "documents", u = owner) {
  const png = await sharp({ create: { width: 60, height: 40, channels: 3, background: "#123456" } }).png().toBuffer();
  const b = "xBOUNDARYx";
  const body = Buffer.concat([Buffer.from(`--${b}\r\nContent-Disposition: form-data; name="file"; filename="a.png"\r\nContent-Type: image/png\r\n\r\n`), png, Buffer.from(`\r\n--${b}--\r\n`)]);
  return t.app.inject({ method: "POST", url: `/v1/listings/${id}/${kind}`, headers: { ...u.auth, "content-type": `multipart/form-data; boundary=${b}` }, payload: body });
}
async function publishThenClose(id: string) {
  await call("POST", `/v1/listings/${id}/submit`, owner);
  await call("POST", `/v1/admin/listings/${id}/decision`, mod, { decision: "APPROVE" });
  expect((await call("POST", `/v1/listings/${id}/actions`, owner, { action: "MARK_RENTED" })).statusCode).toBe(200);
}
const photos = async (id: string) => ((await call("GET", `/v1/listings/${id}`, owner)).json().media as { id: string }[]).map((m) => m.id);

describe("photo order", () => {
  it("saves a new order, keeps a live listing live, and puts later uploads last", async () => {
    const id = await draft();
    const [a, b, c] = [(await upload(id, "media")).json().id, (await upload(id, "media")).json().id, (await upload(id, "media")).json().id];
    await call("POST", `/v1/listings/${id}/submit`, owner);
    await call("POST", `/v1/admin/listings/${id}/decision`, mod, { decision: "APPROVE" });
    expect((await call("PUT", `/v1/listings/${id}/media/order`, owner, { mediaIds: [c, a, b] })).statusCode).toBe(200);
    const pub = await call("GET", `/v1/properties/${id}`);
    expect(pub.json().media.map((m: { id: string }) => m.id)).toEqual([c, a, b]);
    await call("DELETE", `/v1/listings/${id}/media/${c}`, owner);
    const d = (await upload(id, "media")).json().id;
    expect(await photos(id)).toEqual([a, b, d]);
  });
  it("refuses missing, repeated or foreign photos, other people, and changes to a closed listing", async () => {
    const id = await draft(), second = await draft();
    const a = (await upload(id, "media")).json().id, b = (await upload(id, "media")).json().id, x = (await upload(second, "media")).json().id;
    for (const mediaIds of [[a], [a, a], [a, b, b], [a, x], [a, b, x]]) expect((await call("PUT", `/v1/listings/${id}/media/order`, owner, { mediaIds })).statusCode).toBe(409);
    expect((await call("PUT", `/v1/listings/${id}/media/order`, other, { mediaIds: [b, a] })).statusCode).toBe(404);
    expect((await call("PUT", `/v1/listings/${id}/media/order`, mod, { mediaIds: [b, a] })).statusCode).toBe(403);
    expect(await photos(id)).toEqual([a, b]);
    await publishThenClose(id);
    expect((await call("PUT", `/v1/listings/${id}/media/order`, owner, { mediaIds: [b, a] })).statusCode).toBe(409);
    expect((await upload(id, "media")).statusCode).toBe(409);
    expect((await call("DELETE", `/v1/listings/${id}/media/${a}`, owner)).statusCode).toBe(409);
  });
  it("accepts several photos on a live listing, and a moderator cannot approve ones they have not seen", async () => {
    const id = await publishListing(t.app, owner, mod, rental());
    expect((await upload(id, "media")).statusCode).toBe(201);
    const seen = (await call("GET", `/v1/admin/listings/${id}`, mod)).json();
    expect(seen.status).toBe("PENDING_REVIEW");
    expect((await upload(id, "media")).statusCode).toBe(201);
    const approve = (submittedAt: string) => call("POST", `/v1/admin/listings/${id}/decision`, mod, { decision: "APPROVE", submittedAt });
    expect((await approve(seen.submittedAt)).statusCode).toBe(409);
    const again = (await call("GET", `/v1/admin/listings/${id}`, mod)).json();
    expect(again.media).toHaveLength(2);
    expect((await approve(again.submittedAt)).statusCode).toBe(200);
  });
});

describe("verification requests", () => {
  const ask = (id: string, kind: string, u = owner) => call("POST", `/v1/listings/${id}/verification-requests`, u, { kind, message: "Any weekday after 5 pm" });
  const decide = (rid: string, decision: string, u = mod, note = "Visited on 24 December, matches the photos") => call("POST", `/v1/admin/verification-requests/${rid}/decision`, u, { decision, note });

  it("goes from request to more information, reply and approval, and only then shows a label", async () => {
    const id = await publishListing(t.app, owner, mod, rental());
    const r = (await ask(id, "PROPERTY_VISITED")).json();
    expect(r.status).toBe("PENDING");
    expect((await call("GET", "/v1/admin/verification-requests", mod)).json().items.map((x: { id: string }) => x.id)).toContain(r.id);
    expect((await call("GET", `/v1/properties/${id}`)).json().verifications).toEqual([]);

    expect((await decide(r.id, "NEEDS_INFO", mod, "Which gate should we use?")).json().staffNote).toBe("Which gate should we use?");
    expect((await decide(r.id, "APPROVE")).statusCode).toBe(409);
    expect((await call("POST", `/v1/verification-requests/${r.id}/reply`, owner, { message: "Use the north gate" })).json().status).toBe("PENDING");
    expect((await decide(r.id, "APPROVE")).json().status).toBe("APPROVED");
    expect((await decide(r.id, "APPROVE")).statusCode).toBe(409);
    expect((await call("GET", `/v1/properties/${id}`)).json().verifications).toEqual(["Property visit completed"]);
    expect((await ask(id, "PROPERTY_VISITED")).statusCode).toBe(409);
    const mine = await call("GET", `/v1/listings/${id}/verification`, owner);
    expect(mine.json().checks).toHaveLength(1);
    expect(mine.body).not.toContain("matches the photos"); // staff record
    expect((await call("GET", "/v1/me/notifications", owner)).json().items.filter((n: { type: string }) => n.type === "VERIFICATION_UPDATED")).toHaveLength(2);
  });

  it("allows one open request per check, even when sent twice at once, and a new one after cancelling", async () => {
    const id = await publishListing(t.app, owner, mod, rental());
    const codes = (await Promise.all([ask(id, "PROPERTY_VISITED"), ask(id, "PROPERTY_VISITED")])).map((x) => x.statusCode).sort();
    expect(codes).toEqual([201, 409]);
    const r = (await call("GET", `/v1/listings/${id}/verification`, owner)).json().requests[0];
    expect((await call("DELETE", `/v1/verification-requests/${r.id}`, other)).statusCode).toBe(404);
    expect((await call("DELETE", `/v1/verification-requests/${r.id}`, owner)).statusCode).toBe(200);
    expect((await decide(r.id, "APPROVE")).statusCode).toBe(409);
    expect((await ask(id, "PROPERTY_VISITED")).statusCode).toBe(201);
  });

  it("needs documents for a document check and a submitted listing", async () => {
    const id = await draft();
    expect((await ask(id, "PROPERTY_VISITED")).statusCode).toBe(409);
    await call("POST", `/v1/listings/${id}/submit`, owner);
    expect((await ask(id, "DOCUMENTS_REVIEWED")).statusCode).toBe(422);
    expect((await upload(id, "documents")).statusCode).toBe(201);
    expect((await ask(id, "DOCUMENTS_REVIEWED")).statusCode).toBe(201);
    expect((await ask(id, "IDENTITY_REVIEWED")).statusCode).toBe(400);
  });

  it("keeps out other people, and staff cannot approve their own listing", async () => {
    const id = await publishListing(t.app, owner, mod, rental());
    expect((await ask(id, "PROPERTY_VISITED", other)).statusCode).toBe(404);
    expect((await call("GET", `/v1/listings/${id}/verification`, other)).statusCode).toBe(404);
    const r = (await ask(id, "PROPERTY_VISITED")).json();
    expect((await decide(r.id, "APPROVE", owner)).statusCode).toBe(403);
    expect((await call("GET", "/v1/admin/verification-requests", other)).statusCode).toBe(403);
    const staffListing = await publishListing(t.app, admin, mod, rental());
    const own = (await ask(staffListing, "PROPERTY_VISITED", admin)).json();
    expect((await decide(own.id, "APPROVE", admin)).statusCode).toBe(403);
    expect((await call("POST", "/v1/admin/verifications", admin, { kind: "PROPERTY_VISITED", listingId: staffListing, note: "My own place" })).statusCode).toBe(403);
  });

  it("drops a check when the listing is pointed at another property, but not for a price change", async () => {
    const id = await publishListing(t.app, owner, mod, rental());
    await call("POST", "/v1/admin/verifications", mod, { kind: "PROPERTY_VISITED", listingId: id, note: "Seen today" });
    const checks = async () => (await call("GET", `/v1/listings/${id}/verification`, owner)).json().checks.length;
    await call("PATCH", `/v1/listings/${id}`, owner, { rentPaise: 2600000, address: "12 Private Street", lat: 13.0034567 });
    expect(await checks()).toBe(1);
    await call("POST", `/v1/admin/listings/${id}/decision`, mod, { decision: "APPROVE" });
    await call("PATCH", `/v1/listings/${id}`, owner, { address: "99 Another Street" });
    expect(await checks()).toBe(0);
  });
});

describe("property types", () => {
  const types = async () => (await call("GET", "/v1/categories")).json().items as { code: string; label: string; fields: { key: string }[] }[];
  const patch = (code: string, b: object, u = admin) => call("PATCH", `/v1/admin/categories/${code}`, u, b);

  it("starts with the nine built-in types and only lets administrators change them", async () => {
    expect((await types()).slice(0, 9).map((x) => x.code)).toEqual(["APARTMENT", "INDEPENDENT_HOUSE", "VILLA", "RESIDENTIAL_PLOT", "AGRICULTURAL_LAND", "COMMERCIAL_OFFICE", "SHOP", "WAREHOUSE", "INDUSTRIAL"]);
    for (const u of [undefined, owner, mod]) {
      expect([401, 403]).toContain((await call("POST", "/v1/admin/categories", u, { label: "Castle", group: "RESIDENTIAL" })).statusCode);
      expect([401, 403]).toContain((await call("PATCH", "/v1/admin/categories/VILLA", u, { version: 1, label: "Castle" })).statusCode);
    }
  });

  it("creates a hidden type, publishes it, and carries its details through posting, search and display", async () => {
    const made = await call("POST", "/v1/admin/categories", admin, {
      label: "Farm stay", group: "RESIDENTIAL", amenities: ["BOREWELL"],
      fields: [{ label: "Facing", type: "CHOICE", options: ["East", "West"], required: true }, { label: "Number of cows", type: "NUMBER", unit: "cows" }, { label: "Pets allowed", type: "YES_NO" }],
    });
    expect(made.statusCode).toBe(201);
    let type = made.json();
    expect(type).toMatchObject({ code: "FARM_STAY", isActive: false, fields: [{ key: "c_facing" }, { key: "c_number_of_cows" }, { key: "c_pets_allowed" }] });
    expect((await types()).some((x) => x.code === "FARM_STAY")).toBe(false);
    expect((await call("POST", "/v1/listings", owner, rental({ category: "FARM_STAY" }))).statusCode).toBe(400);
    expect((await call("POST", "/v1/admin/categories", admin, { label: "farm STAY", group: "LAND" })).statusCode).toBe(409);
    type = (await patch("FARM_STAY", { version: type.version, isActive: true })).json();
    expect((await types()).some((x) => x.code === "FARM_STAY")).toBe(true);

    const attributes = { ...rental().attributes, c_number_of_cows: 1200, c_pets_allowed: false, c_made_up: "hidden text" };
    const id = await draft({ category: "FARM_STAY", attributes });
    const missing = await call("POST", `/v1/listings/${id}/submit`, owner);
    expect(missing.statusCode).toBe(422);
    expect(missing.json().error.details.map((d: { path: string }) => d.path)).toEqual(["attributes.c_facing"]);
    await call("PATCH", `/v1/listings/${id}`, owner, { attributes: { ...attributes, c_facing: "East" } });
    expect((await call("POST", `/v1/listings/${id}/submit`, owner)).statusCode).toBe(200);
    await call("POST", `/v1/admin/listings/${id}/decision`, mod, { decision: "APPROVE" });
    const pub = await call("GET", `/v1/properties/${id}`);
    expect(pub.json()).toMatchObject({ categoryLabel: "Farm stay", bedrooms: 2, extraDetails: [{ label: "Facing", value: "East" }, { label: "Number of cows", value: "1,200 cows" }, { label: "Pets allowed", value: "No" }] });
    expect(pub.body).not.toContain("hidden text");
    expect((await call("GET", "/v1/search?category=FARM_STAY")).json().total).toBe(1);
    expect((await call("GET", "/v1/search?category=NO_SUCH_TYPE")).json().total).toBe(0);

    // Later edits keep the live listing readable: rename, switch a detail off, add a required one, then hide the type.
    const [facing, cows, pets] = type.fields;
    type = (await patch("FARM_STAY", { version: type.version, label: "Farmhouse stay", fields: [{ ...facing, isActive: false }, cows, pets, { label: "Well depth", type: "NUMBER", required: true }] })).json();
    type = (await patch("FARM_STAY", { version: type.version, isActive: false })).json();
    expect(type.listingCount).toBe(1);
    const later = (await call("GET", `/v1/properties/${id}`)).json();
    expect(later).toMatchObject({ status: "PUBLISHED", categoryLabel: "Farmhouse stay" });
    expect(later.extraDetails[0]).toMatchObject({ label: "Facing", value: "East" });
    expect((await call("PATCH", `/v1/listings/${id}`, owner, { category: "FARM_STAY", negotiable: true })).json().status).toBe("PUBLISHED");
    expect((await t.db.auditLog.count({ where: { entityType: "PropertyType", entityId: "FARM_STAY" } }))).toBe(4);
  });

  it("protects details that listings use, and refuses a stale save", async () => {
    let type = (await call("POST", "/v1/admin/categories", admin, { label: "Studio loft", group: "RESIDENTIAL", fields: [{ label: "View", type: "TEXT" }] })).json();
    const [view] = type.fields;
    expect((await patch("STUDIO_LOFT", { version: type.version, fields: [] })).statusCode).toBe(400);
    expect((await patch("STUDIO_LOFT", { version: type.version, fields: [{ ...view, type: "NUMBER" }] })).statusCode).toBe(400);
    expect((await patch("STUDIO_LOFT", { version: type.version, fields: [view, { label: "view", type: "TEXT" }] })).statusCode).toBe(400);
    expect((await patch("STUDIO_LOFT", { version: type.version, fields: [view, { label: "Side", type: "CHOICE", options: ["Left"] }] })).statusCode).toBe(400);
    const both = await Promise.all([patch("STUDIO_LOFT", { version: type.version, label: "Loft A" }), patch("STUDIO_LOFT", { version: type.version, label: "Loft B" })]);
    expect(both.map((r) => r.statusCode).sort()).toEqual([200, 409]);
    type = both.find((r) => r.statusCode === 200)!.json();
    // a detail in a script with no Latin letters still gets a usable key
    expect((await patch("STUDIO_LOFT", { version: type.version, fields: [view, { label: "நீர் வசதி", type: "TEXT" }] })).json().fields[1].key).toBe("c_detail");
  });

  it("treats a hidden type as unavailable for a draft, and property details as a change that needs review", async () => {
    const type = (await call("POST", "/v1/admin/categories", admin, { label: "Guest house", group: "RESIDENTIAL" })).json();
    const on = (await patch("GUEST_HOUSE", { version: type.version, isActive: true })).json();
    const id = await draft({ category: "GUEST_HOUSE" });
    await patch("GUEST_HOUSE", { version: on.version, isActive: false });
    expect((await call("POST", `/v1/listings/${id}/submit`, owner)).json().error.details[0].path).toBe("category");
    const live = await publishListing(t.app, owner, mod, rental());
    const { carpetAreaSqft, ...rest } = rental().attributes;
    expect((await call("PATCH", `/v1/listings/${live}`, owner, { attributes: { carpetAreaSqft, ...rest } })).json().status).toBe("PUBLISHED");
    expect((await call("PATCH", `/v1/listings/${live}`, owner, { attributes: { ...rest, carpetAreaSqft: 1400 } })).json().status).toBe("PENDING_REVIEW");
  });
});
