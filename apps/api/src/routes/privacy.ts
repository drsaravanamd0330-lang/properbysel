import type { FastifyInstance } from "fastify";
import type { AppContext } from "../context";
import { requireUser } from "../lib/auth";
import { notFound } from "../lib/errors";
import { audit } from "../lib/audit";
import { ownerListing } from "../lib/serialize";

/** What a signed-in person can see and control about their own data: devices and a copy of everything held on them. */
export async function privacyRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db } = ctx;

  app.get("/v1/me/sessions", async (req) => {
    const u = requireUser(req);
    const rows = await db.session.findMany({ where: { userId: u.id, revokedAt: null, expiresAt: { gt: new Date() } }, orderBy: { lastUsedAt: "desc" } });
    return { items: rows.map((s) => ({ id: s.id, userAgent: s.userAgent, createdAt: s.createdAt, lastUsedAt: s.lastUsedAt, current: s.id === u.sid })) };
  });

  app.delete<{ Params: { id: string } }>("/v1/me/sessions/:id", async (req) => {
    const u = requireUser(req);
    const r = await db.session.updateMany({ where: { id: req.params.id, userId: u.id, revokedAt: null }, data: { revokedAt: new Date() } });
    if (!r.count) throw notFound("Session");
    await audit(db, u.id, "SESSION_REVOKED", "Session", req.params.id);
    return { ok: true };
  });

  app.post("/v1/me/sessions/revoke-others", async (req) => {
    const u = requireUser(req);
    const r = await db.session.updateMany({ where: { userId: u.id, revokedAt: null, id: { not: u.sid } }, data: { revokedAt: new Date() } });
    await audit(db, u.id, "SESSIONS_REVOKED_OTHERS", "User", u.id, { count: r.count });
    return { revoked: r.count };
  });

  /**
   * Personal data copy. Holds only this person's own data: no other person's messages, names or numbers,
   * no staff-only notes, and document names rather than the files themselves.
   */
  app.get("/v1/me/export", { config: { rateLimit: { max: ctx.cfg.APP_ENV === "test" ? 100 : 5, timeWindow: "1 hour" } } }, async (req, reply) => {
    const u = requireUser(req);
    const mine = { userId: u.id };
    const [user, consents, notificationPreferences, sessions, listings, documents, favourites, savedSearches, enquiries, messages, visits, orders, tickets, reports, notifications, verificationRequests] = await Promise.all([
      db.user.findUniqueOrThrow({ where: { id: u.id }, include: { roles: { select: { role: true, grantedAt: true } } } }),
      db.consent.findMany({ where: mine, select: { purpose: true, granted: true, createdAt: true }, orderBy: { createdAt: "asc" } }),
      db.notificationPreference.findMany({ where: mine, select: { channel: true, enabled: true, updatedAt: true } }),
      db.session.findMany({ where: mine, select: { userAgent: true, createdAt: true, lastUsedAt: true, revokedAt: true } }),
      db.listing.findMany({ where: { ownerId: u.id }, include: { media: true, city: true, locality: true, propertyType: true, reviews: { select: { decision: true, note: true, createdAt: true } } } }),
      db.privateDocument.findMany({ where: { ownerId: u.id }, select: { label: true, listingId: true, mimeType: true, bytes: true, createdAt: true } }),
      db.favourite.findMany({ where: mine, select: { listingId: true, createdAt: true } }),
      db.savedSearch.findMany({ where: mine, select: { name: true, query: true, alerts: true, createdAt: true } }),
      db.enquiry.findMany({ where: { buyerId: u.id }, select: { listingId: true, message: true, shareBuyerPhone: true, createdAt: true } }),
      db.message.findMany({ where: { senderId: u.id }, select: { conversationId: true, body: true, createdAt: true }, orderBy: { createdAt: "asc" } }),
      db.visitRequest.findMany({ where: { requestedBy: u.id }, select: { proposedAt: true, status: true, note: true, createdAt: true } }),
      db.order.findMany({ where: mine, select: { id: true, status: true, amountPaise: true, taxPaise: true, totalPaise: true, invoiceNumber: true, listingId: true, createdAt: true, plan: { select: { name: true } } } }),
      db.supportTicket.findMany({ where: { requesterId: u.id }, select: { number: true, category: true, subject: true, status: true, createdAt: true, messages: { where: { internal: false }, select: { authorId: true, body: true, createdAt: true }, orderBy: { createdAt: "asc" } } } }),
      db.report.findMany({ where: { reporterId: u.id }, select: { listingId: true, reason: true, details: true, status: true, createdAt: true } }),
      db.notification.findMany({ where: mine, select: { type: true, title: true, body: true, createdAt: true, readAt: true } }),
      db.verificationRequest.findMany({ where: { requesterId: u.id }, select: { listingId: true, kind: true, status: true, message: true, staffNote: true, createdAt: true, reviewedAt: true } }),
    ]);
    await audit(db, u.id, "USER_DATA_EXPORTED", "User", u.id);
    reply.header("content-disposition", 'attachment; filename="properbysel-my-data.json"').header("cache-control", "no-store");
    return {
      generatedAt: new Date(), format: "properbysel-export-v1",
      profile: { id: user.id, name: user.name, phone: user.phone, phoneVerifiedAt: user.phoneVerifiedAt, email: user.email, locale: user.locale, twoStepVerification: !!user.mfaEnabledAt, createdAt: user.createdAt, roles: user.roles },
      consents, notificationPreferences, sessions,
      listings: listings.map((l) => ({ ...ownerListing(l), moderation: l.reviews })),
      documents, favourites, savedSearches, enquiriesSent: enquiries, messagesSent: messages, visitsRequested: visits, orders,
      supportTickets: tickets.map((t) => ({ ...t, messages: t.messages.map((m) => ({ from: m.authorId === u.id ? "you" : "support", body: m.body, createdAt: m.createdAt })) })),
      reportsMade: reports, notifications, verificationRequests,
    };
  });
}
