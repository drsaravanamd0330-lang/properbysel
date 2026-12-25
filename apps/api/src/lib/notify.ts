import type { Prisma, PrismaClient, NotificationChannel } from "@prisma/client";
import type { Channels, OutgoingMessage } from "./channels";

type Tx = PrismaClient | Prisma.TransactionClient;
export interface NotifyInput { userId: string; type: string; title: string; body: string; link?: string | null }

export const OPT_IN_CHANNELS: NotificationChannel[] = ["EMAIL", "SMS", "WHATSAPP"];
/** Notification types that may go to opt-in external channels. Chat messages stay in-app and push to avoid noise and cost. */
const EXTERNAL_TYPES = new Set(["NEW_ENQUIRY", "VISIT_REQUESTED", "VISIT_UPDATED", "LISTING_APPROVE", "LISTING_REQUEST_CHANGES", "LISTING_REJECT", "LISTING_EXPIRED", "LISTING_TAKEN_DOWN", "VERIFICATION_UPDATED", "SAVED_SEARCH_MATCH", "TICKET_REPLY", "ORDER_PAID"]);

/**
 * Creates the in-app notification and queues external deliveries for the channels the user opted in to.
 * Push is on by default once the device has granted permission and registered a token; it can be turned off.
 */
export async function notify(db: Tx, n: NotifyInput) {
  const notification = await db.notification.create({ data: { userId: n.userId, type: n.type, title: n.title, body: n.body, link: n.link ?? null } });
  const prefs = await db.notificationPreference.findMany({ where: { userId: n.userId } });
  const on = (c: NotificationChannel) => prefs.find((p) => p.channel === c)?.enabled;
  const channels: NotificationChannel[] = [];
  if (on("PUSH") !== false && (await db.pushToken.count({ where: { userId: n.userId } })) > 0) channels.push("PUSH");
  if (EXTERNAL_TYPES.has(n.type)) for (const c of OPT_IN_CHANNELS) if (on(c) === true) channels.push(c);
  if (channels.length) {
    await db.notificationDelivery.createMany({ data: channels.map((channel) => ({ notificationId: notification.id, userId: n.userId, channel, type: n.type, title: n.title, body: n.body, link: n.link ?? null })) });
  }
  return notification;
}

const render = (tpl: string, vars: Record<string, string>) => tpl.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k: string) => vars[k] ?? "");
const MAX_ATTEMPTS = 5;

/** Background job: sends queued deliveries. Each row is claimed atomically so overlapping runs cannot double-send. */
export async function deliverPending(db: PrismaClient, channels: Channels, opts: { webOrigin: string; now?: Date; limit?: number } = { webOrigin: "" }) {
  const now = opts.now ?? new Date();
  const due = await db.notificationDelivery.findMany({ where: { status: "PENDING", nextAttemptAt: { lte: now } }, orderBy: { createdAt: "asc" }, take: opts.limit ?? 200 });
  const counts: Record<string, number> = {};
  for (const d of due) {
    const claim = await db.notificationDelivery.updateMany({ where: { id: d.id, status: "PENDING", attempts: d.attempts }, data: { attempts: { increment: 1 } } });
    if (!claim.count) continue;
    const user = await db.user.findUnique({ where: { id: d.userId }, include: { pushTokens: true } });
    const tpl = await db.notificationTemplate.findUnique({ where: { type_channel: { type: d.type, channel: d.channel } } });
    const link = d.link ? (d.link.startsWith("http") ? d.link : `${opts.webOrigin}${d.link}`) : null;
    const vars = { name: user?.name ?? "there", title: d.title, body: d.body, link: link ?? "" };
    let result: Awaited<ReturnType<Channels["EMAIL"]["send"]>>;
    let to: string | string[] | null = null;
    if (!user || user.deletedAt || user.blockedAt) to = null;
    else if (d.channel === "EMAIL") to = user.email;
    else if (d.channel === "PUSH") to = user.pushTokens.map((t) => t.token);
    else to = user.phone.startsWith("+") ? user.phone : null;
    if (tpl && !tpl.isActive) result = { status: "SKIPPED", error: "Template switched off by an administrator" };
    else if (!to || (Array.isArray(to) && !to.length)) result = { status: "SKIPPED", error: "No address for this channel" };
    else {
      const msg: OutgoingMessage = { to, subject: tpl?.subject ? render(tpl.subject, vars) : d.title, body: tpl ? render(tpl.body, vars) : d.body, link, providerTemplateId: tpl?.providerTemplateId, vars };
      try { result = await channels[d.channel].send(msg); } catch (e) { result = { status: "FAILED", error: (e as Error).message.slice(0, 300), retry: true }; }
    }
    if (result.status === "FAILED" && result.invalidTokens?.length) await db.pushToken.deleteMany({ where: { token: { in: result.invalidTokens } } });
    const failedFinal = result.status === "FAILED" && (!result.retry || d.attempts + 1 >= MAX_ATTEMPTS);
    await db.notificationDelivery.update({
      where: { id: d.id },
      data: result.status === "FAILED" && !failedFinal
        ? { status: "PENDING", lastError: result.error, nextAttemptAt: new Date(now.getTime() + 2 ** (d.attempts + 1) * 60_000) }
        : { status: result.status, lastError: "error" in result ? result.error : null, providerRef: "providerRef" in result ? result.providerRef ?? null : null, sentAt: result.status === "SENT" ? now : null },
    });
    counts[result.status] = (counts[result.status] ?? 0) + 1;
  }
  return counts;
}
