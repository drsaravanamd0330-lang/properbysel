import type { FastifyInstance, FastifyReply } from "fastify";
import type { Prisma, NotificationChannel, TicketCategory, TicketStatus } from "@prisma/client";
import { z } from "zod";
import { STAFF_ROLES, slugify } from "@pbs/domain";
import type { AppContext } from "../context";
import { requireUser, requireRole, isStaff } from "../lib/auth";
import { HttpError, notFound, conflict, forbidden } from "../lib/errors";
import { audit } from "../lib/audit";
import { notify } from "../lib/notify";

const HOUR = 3_600_000;
const CHANNELS = ["EMAIL", "SMS", "WHATSAPP", "PUSH"] as const;
const CATEGORIES = ["GENERAL", "ACCOUNT", "LISTING", "PAYMENT", "SAFETY", "GRIEVANCE"] as const;
const STATUSES = ["OPEN", "IN_PROGRESS", "WAITING_ON_USER", "RESOLVED", "CLOSED"] as const;

const prefsSchema = z.object({ channels: z.object({ EMAIL: z.boolean(), SMS: z.boolean(), WHATSAPP: z.boolean(), PUSH: z.boolean() }).partial() });
const templateSchema = z.object({
  type: z.string().trim().regex(/^[A-Z_]{3,40}$/), channel: z.enum(CHANNELS),
  subject: z.string().trim().max(150).optional().nullable(), body: z.string().trim().min(3).max(1000),
  providerTemplateId: z.string().trim().max(100).optional().nullable(), isActive: z.boolean().default(true),
});
const ticketSchema = z.object({
  category: z.enum(CATEGORIES), subject: z.string().trim().min(5).max(150), message: z.string().trim().min(10).max(4000),
  listingId: z.string().max(40).optional(), orderId: z.string().max(40).optional(),
});
const ticketMsgSchema = z.object({ body: z.string().trim().min(1).max(4000), internal: z.boolean().default(false) });
const ticketUpdateSchema = z.object({ status: z.enum(STATUSES).optional(), priority: z.number().int().min(1).max(3).optional(), assigneeId: z.string().max(40).nullable().optional() });
const citySchema = z.object({ name: z.string().trim().min(2).max(60), state: z.string().trim().min(2).max(60), isActive: z.boolean().default(true), lat: z.number().min(6).max(38).optional(), lng: z.number().min(68).max(98).optional() });
const localitySchema = z.object({ name: z.string().trim().min(2).max(80), postcodes: z.array(z.string().regex(/^\d{6}$/)).max(20).default([]), lat: z.number().min(6).max(38).optional(), lng: z.number().min(68).max(98).optional() });
const planUpdateSchema = z.object({
  name: z.string().trim().min(3).max(80).optional(), description: z.string().trim().min(10).max(500).optional(),
  pricePaise: z.number().int().min(0).max(100_000_000).optional(), durationDays: z.number().int().min(1).max(366).optional(),
  listingQuota: z.number().int().min(1).max(10_000).nullable().optional(), isActive: z.boolean().optional(),
});
const verificationSchema = z.object({ kind: z.enum(["IDENTITY_REVIEWED", "PROPERTY_VISITED", "DOCUMENTS_REVIEWED"]), userId: z.string().max(40).optional(), listingId: z.string().max(40).optional(), note: z.string().trim().min(5).max(500) })
  .refine((v) => !!v.userId !== !!v.listingId, "Give either a user or a listing");

/** Grievance timelines follow the IT (Intermediary Guidelines) Rules, 2021 defaults: acknowledge in 24 hours, resolve in 15 days. Confirm with counsel. */
export const GRIEVANCE_ACK_HOURS = 24;
export const GRIEVANCE_RESOLVE_DAYS = 15;

function csv(rows: (string | number | boolean | null | undefined | Date)[][]) {
  const cell = (v: unknown) => {
    let s = v instanceof Date ? v.toISOString() : v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // spreadsheet formula injection guard
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((r) => r.map(cell).join(",")).join("\n") + "\n";
}

export async function opsRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db } = ctx;

  // ---------- Notification preferences (opt-in; consent recorded) ----------
  app.get("/v1/me/notification-preferences", async (req) => {
    const u = requireUser(req);
    const [prefs, user, tokens] = await Promise.all([
      db.notificationPreference.findMany({ where: { userId: u.id } }),
      db.user.findUniqueOrThrow({ where: { id: u.id } }),
      db.pushToken.count({ where: { userId: u.id } }),
    ]);
    const val = (c: NotificationChannel) => prefs.find((p) => p.channel === c)?.enabled ?? (c === "PUSH");
    return {
      channels: Object.fromEntries(CHANNELS.map((c) => [c, val(c)])),
      readiness: { EMAIL: user.email ? "ok" : "add an email address in your profile", SMS: "ok", WHATSAPP: "ok", PUSH: tokens ? "ok" : "allow notifications in the mobile app" },
      providers: Object.fromEntries(CHANNELS.map((c) => [c, ctx.channels[c].name])),
      note: "In-app notifications are always on. Chat messages are sent in-app and by push only.",
    };
  });

  app.put("/v1/me/notification-preferences", async (req) => {
    const u = requireUser(req);
    const { channels } = prefsSchema.parse(req.body);
    for (const [channel, enabled] of Object.entries(channels) as [NotificationChannel, boolean][]) {
      const before = await db.notificationPreference.findUnique({ where: { userId_channel: { userId: u.id, channel } } });
      if (before?.enabled === enabled) continue;
      await db.notificationPreference.upsert({ where: { userId_channel: { userId: u.id, channel } }, create: { userId: u.id, channel, enabled }, update: { enabled } });
      await db.consent.create({ data: { userId: u.id, purpose: `NOTIFY_${channel}`, granted: enabled } });
    }
    return { ok: true };
  });

  // ---------- Notification templates and delivery log (admin) ----------
  app.get("/v1/admin/notification-templates", async (req) => {
    requireRole(req, "ADMIN");
    return {
      items: await db.notificationTemplate.findMany({ orderBy: [{ type: "asc" }, { channel: "asc" }] }),
      providers: Object.fromEntries(CHANNELS.map((c) => [c, ctx.channels[c].name])),
      variables: ["name", "title", "body", "link"],
    };
  });
  app.put("/v1/admin/notification-templates", async (req) => {
    const u = requireRole(req, "ADMIN");
    const b = templateSchema.parse(req.body);
    const t = await db.notificationTemplate.upsert({
      where: { type_channel: { type: b.type, channel: b.channel } },
      create: { ...b, updatedBy: u.id }, update: { ...b, updatedBy: u.id },
    });
    await audit(db, u.id, "NOTIFICATION_TEMPLATE_SET", "NotificationTemplate", t.id, { type: b.type, channel: b.channel, isActive: b.isActive });
    return t;
  });
  app.get<{ Querystring: { status?: string; channel?: string } }>("/v1/admin/deliveries", async (req) => {
    requireRole(req, "ADMIN", "SUPPORT");
    const where: Prisma.NotificationDeliveryWhereInput = {};
    if (req.query.status && ["PENDING", "SENT", "SIMULATED", "FAILED", "NOT_CONFIGURED", "SKIPPED"].includes(req.query.status)) where.status = req.query.status as never;
    if (req.query.channel && (CHANNELS as readonly string[]).includes(req.query.channel)) where.channel = req.query.channel as NotificationChannel;
    const [items, summary] = await Promise.all([
      db.notificationDelivery.findMany({ where, orderBy: { createdAt: "desc" }, take: 100, select: { id: true, channel: true, type: true, title: true, status: true, attempts: true, lastError: true, createdAt: true, sentAt: true } }),
      db.notificationDelivery.groupBy({ by: ["channel", "status"], where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * HOUR) } }, _count: { _all: true } }),
    ]);
    return { items, last7d: summary.map((s) => ({ channel: s.channel, status: s.status, count: s._count._all })), providers: Object.fromEntries(CHANNELS.map((c) => [c, ctx.channels[c].name])) };
  });

  // ---------- Support tickets and grievances ----------
  const ticketOut = (t: Prisma.SupportTicketGetPayload<{ include: { messages: { include: { author: { select: { id: true; name: true } } } }; requester: { select: { id: true; name: true } }; assignee: { select: { id: true; name: true } } } }>, staff: boolean) => ({
    id: t.id, number: t.number, category: t.category, subject: t.subject, status: t.status, priority: t.priority,
    listingId: t.listingId, orderId: t.orderId, createdAt: t.createdAt, updatedAt: t.updatedAt,
    ackDueAt: t.ackDueAt, resolveDueAt: t.resolveDueAt, acknowledgedAt: t.acknowledgedAt, resolvedAt: t.resolvedAt,
    requester: t.requester, assignee: t.assignee,
    messages: t.messages.filter((m) => staff || !m.internal).map((m) => ({ id: m.id, body: m.body, internal: m.internal, createdAt: m.createdAt, author: { id: m.author.id, name: m.author.name }, fromStaff: m.authorId !== t.requesterId })),
  });
  const ticketInclude = { messages: { include: { author: { select: { id: true, name: true } } }, orderBy: { createdAt: "asc" as const } }, requester: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } } };

  app.post("/v1/support/tickets", { config: { rateLimit: { max: 10, timeWindow: "1 hour" } } }, async (req, reply) => {
    const u = requireUser(req);
    const b = ticketSchema.parse(req.body);
    const open = await db.supportTicket.count({ where: { requesterId: u.id, status: { in: ["OPEN", "IN_PROGRESS", "WAITING_ON_USER"] } } });
    if (open >= 10) throw new HttpError(429, "TOO_MANY_TICKETS", "You already have 10 open requests. We will reply to those first.");
    const now = Date.now();
    const grievance = b.category === "GRIEVANCE";
    const t = await db.supportTicket.create({
      data: {
        requesterId: u.id, category: b.category, subject: b.subject, listingId: b.listingId ?? null, orderId: b.orderId ?? null,
        priority: grievance || b.category === "SAFETY" ? 1 : 2,
        ackDueAt: new Date(now + (grievance ? GRIEVANCE_ACK_HOURS : 48) * HOUR),
        resolveDueAt: new Date(now + (grievance ? GRIEVANCE_RESOLVE_DAYS * 24 : 7 * 24) * HOUR),
        messages: { create: { authorId: u.id, body: b.message } },
      },
      include: ticketInclude,
    });
    await audit(db, u.id, "TICKET_CREATE", "SupportTicket", t.id, { category: b.category });
    reply.code(201);
    return ticketOut(t, false);
  });

  app.get("/v1/me/tickets", async (req) => {
    const u = requireUser(req);
    const rows = await db.supportTicket.findMany({ where: { requesterId: u.id }, orderBy: { updatedAt: "desc" }, take: 50 });
    return { items: rows.map((t) => ({ id: t.id, number: t.number, category: t.category, subject: t.subject, status: t.status, updatedAt: t.updatedAt, resolveDueAt: t.resolveDueAt })) };
  });

  async function loadTicket(id: string, u: { id: string; roles: string[] }) {
    const t = await db.supportTicket.findUnique({ where: { id }, include: ticketInclude });
    const staff = isStaff(u as never);
    if (!t || (t.requesterId !== u.id && !staff)) throw notFound("Ticket");
    return { t, staff };
  }

  app.get<{ Params: { id: string } }>("/v1/tickets/:id", async (req) => {
    const u = requireUser(req);
    const { t, staff } = await loadTicket(req.params.id, u);
    return ticketOut(t, staff);
  });

  app.post<{ Params: { id: string } }>("/v1/tickets/:id/messages", { config: { rateLimit: { max: 30, timeWindow: "1 hour" } } }, async (req) => {
    const u = requireUser(req);
    const b = ticketMsgSchema.parse(req.body);
    const { t, staff } = await loadTicket(req.params.id, u);
    if (t.status === "CLOSED") throw conflict("This request is closed. Open a new one if you still need help.");
    const internal = staff && b.internal;
    const fromStaff = staff && t.requesterId !== u.id;
    await db.ticketMessage.create({ data: { ticketId: t.id, authorId: u.id, body: b.body, internal } });
    const data: Prisma.SupportTicketUpdateInput = {};
    if (fromStaff && !internal) {
      if (!t.acknowledgedAt) data.acknowledgedAt = new Date();
      if (t.status === "OPEN") data.status = "IN_PROGRESS";
      await notify(db, { userId: t.requesterId, type: "TICKET_REPLY", title: `Reply on request #${t.number}`, body: b.body.slice(0, 140), link: `/dashboard/support/${t.id}` });
    } else if (!fromStaff && ["WAITING_ON_USER", "RESOLVED"].includes(t.status)) data.status = "OPEN";
    await db.supportTicket.update({ where: { id: t.id }, data: { ...data, updatedAt: new Date() } });
    if (fromStaff) await audit(db, u.id, internal ? "TICKET_NOTE" : "TICKET_REPLY", "SupportTicket", t.id);
    return ticketOut((await loadTicket(t.id, u)).t, staff);
  });

  app.get<{ Querystring: { status?: string; category?: string; overdue?: string } }>("/v1/admin/tickets", async (req) => {
    requireRole(req, ...STAFF_ROLES);
    const where: Prisma.SupportTicketWhereInput = {};
    where.status = req.query.status && (STATUSES as readonly string[]).includes(req.query.status) ? (req.query.status as TicketStatus) : { in: ["OPEN", "IN_PROGRESS", "WAITING_ON_USER"] };
    if (req.query.category && (CATEGORIES as readonly string[]).includes(req.query.category)) where.category = req.query.category as TicketCategory;
    if (req.query.overdue === "1") where.OR = [{ acknowledgedAt: null, ackDueAt: { lt: new Date() } }, { resolvedAt: null, resolveDueAt: { lt: new Date() } }];
    const rows = await db.supportTicket.findMany({ where, include: { requester: { select: { id: true, name: true } }, assignee: { select: { id: true, name: true } } }, orderBy: [{ priority: "asc" }, { createdAt: "asc" }], take: 100 });
    const now = Date.now();
    return { items: rows.map((t) => ({
      id: t.id, number: t.number, category: t.category, subject: t.subject, status: t.status, priority: t.priority, createdAt: t.createdAt,
      requester: t.requester, assignee: t.assignee, ackDueAt: t.ackDueAt, resolveDueAt: t.resolveDueAt,
      ackOverdue: !t.acknowledgedAt && !!t.ackDueAt && t.ackDueAt.getTime() < now, resolveOverdue: !t.resolvedAt && !!t.resolveDueAt && t.resolveDueAt.getTime() < now,
    })) };
  });

  app.patch<{ Params: { id: string } }>("/v1/admin/tickets/:id", async (req) => {
    const u = requireRole(req, ...STAFF_ROLES);
    const b = ticketUpdateSchema.parse(req.body);
    const t = await db.supportTicket.findUnique({ where: { id: req.params.id } });
    if (!t) throw notFound("Ticket");
    if (b.assigneeId) {
      const staffUser = await db.userRole.findFirst({ where: { userId: b.assigneeId, role: { in: [...STAFF_ROLES] } } });
      if (!staffUser) throw new HttpError(400, "VALIDATION", "Tickets can only be assigned to staff");
    }
    const data: Prisma.SupportTicketUncheckedUpdateInput = { ...b };
    if (b.status === "RESOLVED" || b.status === "CLOSED") data.resolvedAt = t.resolvedAt ?? new Date();
    if (b.status && !["OPEN"].includes(b.status) && !t.acknowledgedAt) data.acknowledgedAt = new Date();
    const updated = await db.supportTicket.update({ where: { id: t.id }, data });
    await audit(db, u.id, "TICKET_UPDATE", "SupportTicket", t.id, b);
    if (b.status === "RESOLVED") await notify(db, { userId: t.requesterId, type: "TICKET_REPLY", title: `Request #${t.number} resolved`, body: "Reply within 7 days if the problem is not fixed.", link: `/dashboard/support/${t.id}` });
    return updated;
  });

  // ---------- Cities and localities (admin) ----------
  app.get("/v1/admin/cities", async (req) => {
    requireRole(req, "ADMIN");
    const rows = await db.city.findMany({ include: { localities: { orderBy: { name: "asc" } }, _count: { select: { listings: true } } }, orderBy: { name: "asc" } });
    return { items: rows.map((c) => ({ ...c, listingCount: c._count.listings })) };
  });
  app.post("/v1/admin/cities", async (req, reply) => {
    const u = requireRole(req, "ADMIN");
    const b = citySchema.parse(req.body);
    const slug = slugify(b.name);
    if (await db.city.findUnique({ where: { slug } })) throw conflict("A city with that name already exists");
    const c = await db.city.create({ data: { ...b, slug } });
    await audit(db, u.id, "CITY_CREATE", "City", c.id, { name: b.name });
    reply.code(201);
    return c;
  });
  app.patch<{ Params: { id: string } }>("/v1/admin/cities/:id", async (req) => {
    const u = requireRole(req, "ADMIN");
    const b = citySchema.partial().parse(req.body);
    const c = await db.city.update({ where: { id: req.params.id }, data: b });
    await audit(db, u.id, "CITY_UPDATE", "City", c.id, b);
    return c;
  });
  app.post<{ Params: { id: string } }>("/v1/admin/cities/:id/localities", async (req, reply) => {
    const u = requireRole(req, "ADMIN");
    const b = localitySchema.parse(req.body);
    const city = await db.city.findUnique({ where: { id: req.params.id } });
    if (!city) throw notFound("City");
    const slug = slugify(b.name);
    if (await db.locality.findUnique({ where: { cityId_slug: { cityId: city.id, slug } } })) throw conflict("That locality already exists in this city");
    const l = await db.locality.create({ data: { ...b, slug, cityId: city.id } });
    await audit(db, u.id, "LOCALITY_CREATE", "Locality", l.id, { city: city.slug, name: b.name });
    reply.code(201);
    return l;
  });
  app.patch<{ Params: { id: string } }>("/v1/admin/localities/:id", async (req) => {
    const u = requireRole(req, "ADMIN");
    const b = localitySchema.partial().parse(req.body);
    const l = await db.locality.update({ where: { id: req.params.id }, data: b });
    await audit(db, u.id, "LOCALITY_UPDATE", "Locality", l.id, b);
    return l;
  });

  // ---------- Plans (admin). Existing orders keep the amounts they were created with. ----------
  app.get("/v1/admin/plans", async (req) => {
    requireRole(req, "ADMIN");
    return { items: await db.plan.findMany({ orderBy: [{ kind: "asc" }, { pricePaise: "asc" }] }) };
  });
  app.patch<{ Params: { id: string } }>("/v1/admin/plans/:id", async (req) => {
    const u = requireRole(req, "ADMIN");
    const b = planUpdateSchema.parse(req.body);
    const before = await db.plan.findUnique({ where: { id: req.params.id } });
    if (!before) throw notFound("Plan");
    const p = await db.plan.update({ where: { id: before.id }, data: { ...b, ...(b.pricePaise !== undefined ? { pricePaise: BigInt(b.pricePaise) } : {}) } });
    await audit(db, u.id, "PLAN_UPDATE", "Plan", p.id, { before: { pricePaise: Number(before.pricePaise), isActive: before.isActive, listingQuota: before.listingQuota }, change: b });
    return p;
  });

  // ---------- Verification review (moderators). Labels describe exactly what was checked. ----------
  app.post("/v1/admin/verifications", async (req, reply) => {
    const u = requireRole(req, "MODERATOR", "ADMIN");
    const b = verificationSchema.parse(req.body);
    const listing = b.listingId ? await db.listing.findUnique({ where: { id: b.listingId } }) : null;
    if (b.listingId && !listing) throw notFound("Listing");
    if ((listing?.ownerId ?? b.userId) === u.id) throw forbidden("Another member of staff must check your own listing or account");
    if (b.userId && !(await db.user.findUnique({ where: { id: b.userId } }))) throw notFound("User");
    const openKey = b.listingId ? `${b.listingId}:${b.kind}` : null;
    const dup = await db.verification.findFirst({ where: { kind: b.kind, userId: b.userId ?? null, listingId: b.listingId ?? null } });
    if (dup) throw conflict("That check is already recorded");
    const v = await db.verification.create({ data: { kind: b.kind, userId: b.userId ?? null, listingId: b.listingId ?? null, reviewedBy: u.id, note: b.note } });
    // Recording a check directly also answers an open request for it.
    if (openKey) await db.verificationRequest.updateMany({ where: { openKey }, data: { status: "APPROVED", openKey: null, reviewedBy: u.id, reviewedAt: new Date() } });
    await audit(db, u.id, "VERIFICATION_ADD", b.listingId ? "Listing" : "User", (b.listingId ?? b.userId)!, { kind: b.kind });
    reply.code(201);
    return v;
  });
  app.delete<{ Params: { id: string } }>("/v1/admin/verifications/:id", async (req) => {
    const u = requireRole(req, "MODERATOR", "ADMIN");
    const v = await db.verification.findUnique({ where: { id: req.params.id } });
    if (!v) throw notFound("Verification");
    await db.verification.delete({ where: { id: v.id } });
    await audit(db, u.id, "VERIFICATION_REMOVE", v.listingId ? "Listing" : "User", (v.listingId ?? v.userId)!, { kind: v.kind });
    return { ok: true };
  });

  // ---------- Controlled exports (admin only, audited, no phone numbers or addresses) ----------
  app.get<{ Params: { kind: string } }>("/v1/admin/exports/:kind", async (req, reply: FastifyReply) => {
    const u = requireRole(req, "ADMIN");
    const kind = req.params.kind;
    let body: string;
    if (kind === "listings") {
      const rows = await db.listing.findMany({ where: { isDemo: false }, include: { city: true, locality: true }, orderBy: { createdAt: "asc" }, take: 10_000 });
      body = csv([["id", "status", "advertiserType", "transaction", "category", "city", "locality", "pricePaise", "rentPaise", "leasePaise", "areaSqft", "reraNumber", "createdAt", "publishedAt", "expiresAt", "closedAt"],
        ...rows.map((l) => [l.id, l.status, l.advertiserType, l.transaction, l.category, l.city?.name, l.locality?.name, l.pricePaise?.toString(), l.rentPaise?.toString(), l.leasePaise?.toString(), l.areaSqft?.toString(), l.reraNumber, l.createdAt, l.publishedAt, l.expiresAt, l.closedAt])]);
    } else if (kind === "orders") {
      const rows = await db.order.findMany({ include: { plan: true }, orderBy: { createdAt: "asc" }, take: 10_000 });
      body = csv([["id", "invoiceNumber", "status", "plan", "amountPaise", "taxPaise", "totalPaise", "provider", "providerRef", "userId", "createdAt", "updatedAt"],
        ...rows.map((o) => [o.id, o.invoiceNumber, o.status, o.plan.code, o.amountPaise.toString(), o.taxPaise.toString(), o.totalPaise.toString(), o.provider, o.providerRef, o.userId, o.createdAt, o.updatedAt])]);
    } else if (kind === "tickets") {
      const rows = await db.supportTicket.findMany({ orderBy: { createdAt: "asc" }, take: 10_000 });
      body = csv([["number", "category", "status", "priority", "createdAt", "ackDueAt", "acknowledgedAt", "resolveDueAt", "resolvedAt"],
        ...rows.map((t) => [t.number, t.category, t.status, t.priority, t.createdAt, t.ackDueAt, t.acknowledgedAt, t.resolveDueAt, t.resolvedAt])]);
    } else throw notFound("Export");
    await audit(db, u.id, "EXPORT", "Export", kind, { bytes: body.length });
    reply.header("content-type", "text/csv; charset=utf-8").header("content-disposition", `attachment; filename="properbysel-${kind}-${new Date().toISOString().slice(0, 10)}.csv"`).header("cache-control", "no-store");
    return body;
  });
}
