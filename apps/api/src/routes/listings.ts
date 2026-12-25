import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { Prisma, type Listing } from "@prisma/client";
import { listingDraftSchema, validateForSubmit, type ListingDraftInput } from "@pbs/validation";
import {
  nextStatus, actorFor, FREELY_EDITABLE, MATERIAL_FIELDS, LISTING_TTL_DAYS, toSqft,
  TransitionError, type CategoryGroup, type ListingAction, type ListingStatus, type AreaUnit,
} from "@pbs/domain";
import type { AppContext } from "../context";
import { requireUser, type AuthUser } from "../lib/auth";
import { HttpError, notFound, forbidden, conflict } from "../lib/errors";
import { ownerListing } from "../lib/serialize";
import { typeDef } from "../lib/property-types";
import { audit } from "../lib/audit";

const include = { media: true, city: true, locality: true, propertyType: true, owner: { select: { id: true, name: true } }, verifications: true } as const;

/** Columns derived from attributes and prices, used for indexed search. */
export function derived(l: Pick<Listing, "transaction" | "pricePaise" | "rentPaise" | "leasePaise" | "attributes">, group: CategoryGroup | undefined) {
  const a = (l.attributes ?? {}) as Record<string, unknown>;
  const n = (v: unknown) => (v === undefined || v === null || v === "" ? undefined : Number(v));
  const out: Prisma.ListingUpdateInput = {};
  if (group === "RESIDENTIAL") {
    out.bedrooms = n(a.bedrooms) ?? null;
    out.furnishing = (a.furnishing as Listing["furnishing"]) ?? null;
    const area = n(a.carpetAreaSqft) ?? n(a.builtUpAreaSqft) ?? n(a.superBuiltUpAreaSqft);
    out.areaSqft = area ?? null; out.areaValue = area ?? null; out.areaUnit = area ? "SQFT" : null;
  } else if (group === "LAND") {
    const v = n(a.plotArea); const unit = (a.plotAreaUnit as AreaUnit) ?? "SQFT";
    out.bedrooms = null; out.furnishing = null;
    out.areaValue = v ?? null; out.areaUnit = v ? unit : null; out.areaSqft = v ? toSqft(v, unit) : null;
  } else if (group === "COMMERCIAL") {
    const v = n(a.builtUpAreaSqft);
    out.bedrooms = null; out.furnishing = null; out.areaSqft = v ?? null; out.areaValue = v ?? null; out.areaUnit = v ? "SQFT" : null;
  }
  out.sortPricePaise = l.transaction === "SALE" ? l.pricePaise : l.transaction === "RENT" ? l.rentPaise : l.transaction === "LEASE" ? l.leasePaise : null;
  return out;
}

export async function loadOwned(ctx: AppContext, id: string, u: AuthUser) {
  const l = await ctx.db.listing.findUnique({ where: { id }, include });
  if (!l) throw notFound("Listing");
  const actor = actorFor(l.ownerId === u.id, u.roles);
  if (!actor) throw notFound("Listing"); // do not reveal existence to other users
  return { l, actor };
}

export async function transition(ctx: AppContext, l: Listing, action: ListingAction, actor: "OWNER" | "MODERATOR" | "SYSTEM", actorId: string | null, extra: Prisma.ListingUpdateInput = {}) {
  let to: ListingStatus;
  try { to = nextStatus(l.status, action, actor); } catch (e) {
    if (e instanceof TransitionError) throw conflict(e.message);
    throw e;
  }
  const now = new Date();
  const data: Prisma.ListingUpdateInput = { status: to, ...extra };
  if (to === "PENDING_REVIEW") data.submittedAt = now;
  if (to === "PUBLISHED" && action === "APPROVE") { data.publishedAt = now; data.expiresAt = new Date(now.getTime() + LISTING_TTL_DAYS * 86400_000); }
  if (to === "SOLD" || to === "RENTED" || to === "ARCHIVED") data.closedAt = now;
  // Optimistic concurrency: only update if status and submission are unchanged since we read them.
  const res = await ctx.db.listing.updateMany({ where: { id: l.id, status: l.status, submittedAt: l.submittedAt }, data: data as Prisma.ListingUpdateManyMutationInput });
  if (res.count !== 1) throw conflict("This listing was changed by someone else. Reload and try again.");
  await audit(ctx.db, actorId, `LISTING_${action}`, "Listing", l.id, { from: l.status, to });
  return to;
}

/** Listings that count against the advertiser's allowance. */
const ACTIVE_STATUSES: ListingStatus[] = ["PENDING_REVIEW", "CHANGES_REQUESTED", "PUBLISHED", "PAUSED"];

/**
 * Free allowance, or the largest active subscription quota if higher (e.g. Agent Pro: 20).
 * Checked on submit and renew so a draft can always be saved.
 */
export async function listingAllowance(ctx: AppContext, userId: string, excludeListingId?: string) {
  const now = new Date();
  const subs = await ctx.db.entitlement.findMany({ where: { userId, kind: "ADVERTISER_SUBSCRIPTION", revokedAt: null, startsAt: { lte: now }, endsAt: { gt: now } }, include: { order: { include: { plan: true } } } });
  const subQuota = Math.max(0, ...subs.map((s) => s.order.plan.listingQuota ?? 0));
  const limit = Math.max(ctx.cfg.FREE_LISTING_ALLOWANCE, subQuota);
  const used = await ctx.db.listing.count({ where: { ownerId: userId, isDemo: false, status: { in: ACTIVE_STATUSES }, ...(excludeListingId ? { id: { not: excludeListingId } } : {}) } });
  return { limit, used, remaining: Math.max(0, limit - used), source: subQuota > ctx.cfg.FREE_LISTING_ALLOWANCE ? "subscription" : "free" };
}

async function enforceAllowance(ctx: AppContext, userId: string, listingId: string) {
  const a = await listingAllowance(ctx, userId, listingId);
  if (a.remaining <= 0) {
    throw new HttpError(402, "LISTING_LIMIT", `You have ${a.used} active listings, which is your limit of ${a.limit}. Close or archive one, or upgrade to Agent Pro on the pricing page.`, { ...a, upgradeUrl: "/pricing" });
  }
}

const actionSchema = z.object({ action: z.enum(["PAUSE", "RESUME", "MARK_SOLD", "MARK_RENTED", "ARCHIVE", "RENEW"]) });

export async function listingRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db } = ctx;

  /** A listing can keep a type that has since been hidden, but cannot move to one. */
  async function checkType(code: string | undefined, current: string | null) {
    if (!code || code === current) return;
    const t = await db.propertyType.findUnique({ where: { code } });
    if (!t?.isActive) throw new HttpError(400, "VALIDATION", "Please check the highlighted fields", [{ path: "category", message: "Choose a property type from the list" }]);
  }

  app.post("/v1/listings", { config: { rateLimit: { max: 30, timeWindow: "1 hour" } } }, async (req, reply) => {
    const u = requireUser(req);
    const drafts = await db.listing.count({ where: { ownerId: u.id, status: "DRAFT" } });
    if (drafts >= 20) throw new HttpError(429, "TOO_MANY_DRAFTS", "You have too many drafts. Finish or delete some first.");
    const body = listingDraftSchema.parse(req.body ?? {});
    await checkType(body.category, null);
    const l = await db.listing.create({ data: { ...toData(body), ownerId: u.id }, include });
    await db.listing.update({ where: { id: l.id }, data: derived(l, l.propertyType?.group) });
    if (!u.roles.includes("ADVERTISER")) await db.userRole.upsert({ where: { userId_role: { userId: u.id, role: "ADVERTISER" } }, create: { userId: u.id, role: "ADVERTISER" }, update: {} });
    await audit(db, u.id, "LISTING_CREATE", "Listing", l.id);
    reply.code(201);
    return ownerListing(await db.listing.findUniqueOrThrow({ where: { id: l.id }, include }));
  });

  app.get("/v1/me/listing-allowance", async (req) => listingAllowance(ctx, requireUser(req).id));

  app.get("/v1/me/listings", async (req) => {
    const u = requireUser(req);
    const q = z.object({ status: z.string().optional() }).parse(req.query);
    const rows = await db.listing.findMany({ where: { ownerId: u.id, ...(q.status ? { status: q.status as ListingStatus } : { status: { not: "ARCHIVED" } }) }, include, orderBy: { updatedAt: "desc" } });
    const counts = await db.enquiry.groupBy({ by: ["listingId"], where: { listingId: { in: rows.map((r) => r.id) } }, _count: true });
    const cmap = new Map(counts.map((c) => [c.listingId, c._count]));
    return { items: rows.map((r) => ({ ...ownerListing(r), enquiryCount: cmap.get(r.id) ?? 0 })) };
  });

  app.get("/v1/listings/:id", async (req) => {
    const u = requireUser(req);
    const { l } = await loadOwned(ctx, (req.params as { id: string }).id, u);
    const lastReview = await db.moderationReview.findFirst({ where: { listingId: l.id }, orderBy: { createdAt: "desc" } });
    return { ...ownerListing(l), lastReview: lastReview && l.ownerId === u.id && lastReview.decision !== "APPROVE" ? { decision: lastReview.decision, note: lastReview.note, at: lastReview.createdAt } : lastReview };
  });

  /** Autosave / edit. */
  app.patch("/v1/listings/:id", async (req) => {
    const u = requireUser(req);
    const { l, actor } = await loadOwned(ctx, (req.params as { id: string }).id, u);
    if (actor !== "OWNER") throw forbidden("Only the advertiser can edit this listing");
    const body = listingDraftSchema.parse(req.body ?? {});
    await checkType(body.category, l.category);
    const data = toData(body);
    if (body.cityId && body.localityId) {
      const loc = await db.locality.findUnique({ where: { id: body.localityId } });
      if (!loc || loc.cityId !== body.cityId) throw new HttpError(400, "VALIDATION", "Locality does not belong to that city");
    }

    if (FREELY_EDITABLE.includes(l.status)) {
      // ok
    } else if (l.status === "PUBLISHED" || l.status === "PAUSED") {
      const material = MATERIAL_FIELDS.some((f) => changed(body, l, f));
      if (material) {
        const updated = await db.listing.update({ where: { id: l.id }, data, include });
        await db.listing.update({ where: { id: l.id }, data: derived(updated, updated.propertyType?.group) });
        await transition(ctx, updated, "EDIT_MATERIAL", "OWNER", u.id);
        await dropStaleChecks(ctx, l, body, u.id);
        return { ...ownerListing(await db.listing.findUniqueOrThrow({ where: { id: l.id }, include })), notice: "Your changes will be visible after review." };
      }
    } else {
      throw conflict(`This listing cannot be edited while it is ${l.status.toLowerCase().replace("_", " ")}`);
    }
    const updated = await db.listing.update({ where: { id: l.id }, data, include });
    await db.listing.update({ where: { id: l.id }, data: derived(updated, updated.propertyType?.group) });
    await dropStaleChecks(ctx, l, body, u.id);
    return ownerListing(await db.listing.findUniqueOrThrow({ where: { id: l.id }, include }));
  });

  app.post("/v1/listings/:id/submit", async (req) => {
    const u = requireUser(req);
    const { l, actor } = await loadOwned(ctx, (req.params as { id: string }).id, u);
    if (actor !== "OWNER") throw forbidden();
    const issues = validateForSubmit({ ...fromRow(l), mediaCount: l.media.length }, typeDef(l.propertyType));
    if (l.status === "DRAFT" && l.propertyType?.isActive === false) issues.push({ path: "category", message: `"${l.propertyType.label}" is no longer offered. Choose another property type.` });
    if (issues.length) throw new HttpError(422, "INCOMPLETE", "Some details are missing", issues);
    if (l.status === "DRAFT") await enforceAllowance(ctx, u.id, l.id);
    await transition(ctx, l, "SUBMIT", "OWNER", u.id);
    return ownerListing(await db.listing.findUniqueOrThrow({ where: { id: l.id }, include }));
  });

  app.post("/v1/listings/:id/actions", async (req) => {
    const u = requireUser(req);
    const { action } = actionSchema.parse(req.body);
    const { l, actor } = await loadOwned(ctx, (req.params as { id: string }).id, u);
    if (action === "RENEW" && actor === "OWNER") await enforceAllowance(ctx, u.id, l.id);
    await transition(ctx, l, action, actor, u.id);
    return ownerListing(await db.listing.findUniqueOrThrow({ where: { id: l.id }, include }));
  });

  app.delete("/v1/listings/:id", async (req) => {
    const u = requireUser(req);
    const { l, actor } = await loadOwned(ctx, (req.params as { id: string }).id, u);
    if (actor !== "OWNER" || l.status !== "DRAFT") throw conflict("Only drafts can be deleted. Archive other listings instead.");
    await db.listing.delete({ where: { id: l.id } });
    await audit(db, u.id, "LISTING_DELETE_DRAFT", "Listing", l.id);
    return { ok: true };
  });
}

/** Comparable form of a stored or submitted value: key order, empty text and number types do not count as changes. */
function comparable(v: unknown): unknown {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "bigint" || Prisma.Decimal.isDecimal(v)) return Number(v);
  if (v instanceof Date) return v.toISOString();
  if (Array.isArray(v)) return v.map(comparable);
  if (typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([, x]) => comparable(x) !== null).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, comparable(x)]));
  return v;
}
/** Coordinates are stored to 6 decimals, so compare them that way. */
const asStored = (f: string, v: unknown) => ((f === "lat" || f === "lng") && typeof v === "number" ? Number(v.toFixed(6)) : v);
const changed = (body: ListingDraftInput, l: Listing, f: string) => f in body && JSON.stringify(comparable(asStored(f, (body as Record<string, unknown>)[f]))) !== JSON.stringify(comparable((l as Record<string, unknown>)[f]));

/** A visit or document check describes one property. If the listing now points somewhere else, the check no longer holds. */
const PROPERTY_IDENTITY = ["category", "cityId", "localityId", "address", "postcode", "lat", "lng"] as const;
async function dropStaleChecks(ctx: AppContext, before: Listing, body: ListingDraftInput, userId: string) {
  const fields = PROPERTY_IDENTITY.filter((f) => changed(body, before, f));
  if (!fields.length) return;
  const r = await ctx.db.verification.deleteMany({ where: { listingId: before.id } });
  if (r.count) await audit(ctx.db, userId, "VERIFICATION_LAPSED", "Listing", before.id, { changed: fields, removed: r.count });
}

function toData(b: ListingDraftInput): Prisma.ListingUncheckedUpdateInput & Prisma.ListingUncheckedCreateInput {
  const d: Record<string, unknown> = { ...b };
  for (const k of ["pricePaise", "rentPaise", "leasePaise", "depositPaise", "maintenancePaise"] as const) {
    if (b[k] !== undefined) d[k] = BigInt(b[k]!);
  }
  if (b.postcode === "") d.postcode = null;
  if (b.reraNumber === "") d.reraNumber = null;
  if (b.agentReraNumber === "") d.agentReraNumber = null;
  return d as Prisma.ListingUncheckedUpdateInput & Prisma.ListingUncheckedCreateInput;
}

export function fromRow(l: Listing): ListingDraftInput {
  const opt = <T>(v: T | null) => (v === null ? undefined : v);
  return {
    advertiserType: opt(l.advertiserType), transaction: opt(l.transaction), category: opt(l.category),
    title: opt(l.title), description: opt(l.description), cityId: opt(l.cityId), localityId: opt(l.localityId),
    attributes: l.attributes as Record<string, unknown>, contactConsent: l.contactConsent,
    pricePaise: l.pricePaise === null ? undefined : Number(l.pricePaise),
    rentPaise: l.rentPaise === null ? undefined : Number(l.rentPaise),
    leasePaise: l.leasePaise === null ? undefined : Number(l.leasePaise),
    brokerageDisclosure: opt(l.brokerageDisclosure),
    reraNumber: opt(l.reraNumber), agentReraNumber: opt(l.agentReraNumber),
  };
}
