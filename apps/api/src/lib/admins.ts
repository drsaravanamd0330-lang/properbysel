import type { Prisma } from "@prisma/client";
import { conflict } from "./errors";

/**
 * Call inside a transaction before an account loses admin access (role removed, blocked or deleted).
 * The advisory lock serialises these changes so two admins cannot remove each other at the same moment.
 */
export async function assertAnotherAdmin(tx: Prisma.TransactionClient, userId: string) {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('properbysel:admins'))`;
  const others = await tx.user.count({ where: { id: { not: userId }, blockedAt: null, deletedAt: null, roles: { some: { role: "ADMIN" } } } });
  if (!others) throw conflict("This is the only active admin account. Make someone else an admin first.");
}
