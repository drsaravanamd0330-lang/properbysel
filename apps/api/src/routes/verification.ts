import type { FastifyInstance } from "fastify";
import { Prisma, type VerificationKind, type VerificationRequest } from "@prisma/client";
import { verificationDecisionSchema, verificationReplySchema, verificationRequestSchema } from "@pbs/validation";
import type { AppContext } from "../context";
import { requireRole, requireUser, type AuthUser } from "../lib/auth";
import { HttpError, conflict, forbidden, notFound } from "../lib/errors";
import { audit } from "../lib/audit";
import { notify } from "../lib/notify";
import { loadOwned } from "./listings";

const CHECK_NAME: Partial<Record<VerificationKind, string>> = { PROPERTY_VISITED: "property visit", DOCUMENTS_REVIEWED: "document review" };
export const requestView = (r: VerificationRequest) => ({ id: r.id, kind: r.kind, status: r.status, message: r.message, staffNote: r.staffNote, createdAt: r.createdAt, reviewedAt: r.reviewedAt });

/** Owners ask for a check, staff carry it out. A label only ever appears on a listing after staff approve. */
export async function verificationRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db } = ctx;

  async function owned(id: string, u: AuthUser) {
    const { l, actor } = await loadOwned(ctx, id, u);
    if (actor !== "OWNER") throw forbidden("Only the advertiser can do this");
    return l;
  }

  app.get<{ Params: { id: string } }>("/v1/listings/:id/verification", async (req) => {
    const l = await owned(req.params.id, requireUser(req));
    const [requests, documents] = await Promise.all([
      db.verificationRequest.findMany({ where: { listingId: l.id }, orderBy: { createdAt: "desc" } }),
      db.privateDocument.findMany({ where: { listingId: l.id }, select: { id: true, label: true, createdAt: true }, orderBy: { createdAt: "asc" } }),
    ]);
    return { title: l.title, status: l.status, checks: l.verifications.map((v) => ({ kind: v.kind, createdAt: v.createdAt })), requests: requests.map(requestView), documents };
  });

  app.post<{ Params: { id: string } }>("/v1/listings/:id/verification-requests", { config: { rateLimit: { max: 20, timeWindow: "1 hour" } } }, async (req, reply) => {
    const u = requireUser(req);
    const b = verificationRequestSchema.parse(req.body);
    const l = await owned(req.params.id, u);
    if (!["PENDING_REVIEW", "PUBLISHED", "PAUSED"].includes(l.status)) throw conflict("Submit the listing first. Checks are for listings that are in review or live.");
    if (l.verifications.some((v) => v.kind === b.kind)) throw conflict("This check is already done");
    if (b.kind === "PROPERTY_VISITED" && !l.address?.trim()) throw new HttpError(422, "INCOMPLETE", "Add the full address to the listing first, so staff know where to go. It stays private.");
    if (b.kind === "DOCUMENTS_REVIEWED" && !(await db.privateDocument.count({ where: { listingId: l.id } }))) throw new HttpError(422, "INCOMPLETE", "Upload at least one document first");
    let r: VerificationRequest;
    try {
      r = await db.verificationRequest.create({ data: { listingId: l.id, requesterId: u.id, kind: b.kind, openKey: `${l.id}:${b.kind}`, message: b.message || null } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") throw conflict("You have already asked for this check");
      throw e;
    }
    await audit(db, u.id, "VERIFICATION_REQUEST", "Listing", l.id, { kind: b.kind });
    reply.code(201);
    return requestView(r);
  });

  async function mine(id: string, u: AuthUser) {
    const r = await db.verificationRequest.findUnique({ where: { id } });
    if (!r || r.requesterId !== u.id) throw notFound("Request");
    return r;
  }

  /** Answers a "more information" note and puts the request back in the queue. */
  app.post<{ Params: { id: string } }>("/v1/verification-requests/:id/reply", async (req) => {
    const u = requireUser(req);
    const { message } = verificationReplySchema.parse(req.body);
    const r = await mine(req.params.id, u);
    const res = await db.verificationRequest.updateMany({ where: { id: r.id, status: "NEEDS_INFO" }, data: { status: "PENDING", message } });
    if (!res.count) throw conflict("This request is not waiting for more information");
    await audit(db, u.id, "VERIFICATION_REPLY", "Listing", r.listingId, { kind: r.kind });
    return requestView(await db.verificationRequest.findUniqueOrThrow({ where: { id: r.id } }));
  });

  app.delete<{ Params: { id: string } }>("/v1/verification-requests/:id", async (req) => {
    const u = requireUser(req);
    const r = await mine(req.params.id, u);
    const res = await db.verificationRequest.updateMany({ where: { id: r.id, openKey: { not: null } }, data: { status: "CANCELLED", openKey: null } });
    if (!res.count) throw conflict("This request is already closed");
    await audit(db, u.id, "VERIFICATION_CANCEL", "Listing", r.listingId, { kind: r.kind });
    return { ok: true };
  });

  // ---------- Staff ----------
  app.get<{ Querystring: { status?: string } }>("/v1/admin/verification-requests", async (req) => {
    requireRole(req, "MODERATOR", "ADMIN");
    const status = (["PENDING", "NEEDS_INFO", "APPROVED", "DECLINED", "CANCELLED"] as const).find((s) => s === req.query.status) ?? "PENDING";
    const rows = await db.verificationRequest.findMany({
      where: { status }, take: 100, orderBy: { createdAt: status === "PENDING" || status === "NEEDS_INFO" ? "asc" : "desc" },
      include: { listing: { select: { id: true, title: true, status: true, locality: { select: { name: true } }, _count: { select: { documents: true } } } }, requester: { select: { id: true, name: true } } },
    });
    return { items: rows.map((r) => ({ ...requestView(r), requester: r.requester, listing: { id: r.listing.id, title: r.listing.title, status: r.listing.status, locality: r.listing.locality?.name ?? null, documentCount: r.listing._count.documents } })) };
  });

  app.post<{ Params: { id: string } }>("/v1/admin/verification-requests/:id/decision", async (req) => {
    const u = requireRole(req, "MODERATOR", "ADMIN");
    const b = verificationDecisionSchema.parse(req.body);
    const r = await db.verificationRequest.findUnique({ where: { id: req.params.id }, include: { listing: { select: { title: true, ownerId: true } } } });
    if (!r) throw notFound("Request");
    if (r.listing.ownerId === u.id) throw forbidden("Another member of staff must check your own listing");
    const status = ({ APPROVE: "APPROVED", NEEDS_INFO: "NEEDS_INFO", DECLINE: "DECLINED" } as const)[b.decision];
    const name = CHECK_NAME[r.kind] ?? "check";
    await db.$transaction(async (tx) => {
      // The approval note is the staff record of what was seen, so it is kept on the check and not shown to the owner.
      const res = await tx.verificationRequest.updateMany({
        where: { id: r.id, status: "PENDING" },
        data: { status, reviewedBy: u.id, reviewedAt: new Date(), staffNote: b.decision === "APPROVE" ? null : b.note, ...(b.decision === "NEEDS_INFO" ? {} : { openKey: null }) },
      });
      if (!res.count) throw conflict("This request has already been answered. Reload to see it.");
      if (b.decision === "APPROVE" && !(await tx.verification.findFirst({ where: { listingId: r.listingId, kind: r.kind } }))) {
        await tx.verification.create({ data: { kind: r.kind, listingId: r.listingId, reviewedBy: u.id, note: b.note } });
      }
      await notify(tx, {
        userId: r.requesterId, type: "VERIFICATION_UPDATED", link: `/dashboard/verification/${r.listingId}`,
        title: { APPROVE: "Check completed", NEEDS_INFO: "More information needed", DECLINE: "Check not completed" }[b.decision],
        body: b.decision === "APPROVE" ? `The ${name} for "${r.listing.title}" is done and now shows on your listing.` : `About the ${name} for "${r.listing.title}": ${b.note}`,
      });
    });
    await audit(db, u.id, `VERIFICATION_${b.decision}`, "Listing", r.listingId, { kind: r.kind, requestId: r.id });
    return requestView(await db.verificationRequest.findUniqueOrThrow({ where: { id: r.id } }));
  });
}
