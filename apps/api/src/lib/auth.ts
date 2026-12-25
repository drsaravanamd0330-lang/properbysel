import { SignJWT, jwtVerify } from "jose";
import type { FastifyRequest } from "fastify";
import type { PrismaClient } from "@prisma/client";
import type { Role } from "@pbs/domain";
import { STAFF_ROLES } from "@pbs/domain";
import { unauthorized, forbidden, HttpError } from "./errors";

export interface AuthUser {
  id: string;
  roles: Role[];
  /** Session this token belongs to. Checked on every request, so sign-out and blocking take effect at once. */
  sid?: string;
  /** True when this session passed the authenticator-app check. */
  mfa?: boolean;
  /** Staff roles held but withheld because two-step verification is required and missing. */
  lockedStaffRoles?: Role[];
}

declare module "fastify" {
  interface FastifyRequest { authUser: AuthUser | null }
}

export class TokenService {
  private key: Uint8Array;
  constructor(secret: string, private ttlMin: number) { this.key = new TextEncoder().encode(secret); }
  async sign(u: AuthUser): Promise<string> {
    return new SignJWT({ roles: u.roles, mfa: !!u.mfa, sid: u.sid }).setProtectedHeader({ alg: "HS256" }).setSubject(u.id)
      .setIssuedAt().setIssuer("properbysel").setAudience("properbysel-api").setExpirationTime(`${this.ttlMin}m`).sign(this.key);
  }
  async verify(token: string): Promise<AuthUser | null> {
    try {
      const { payload } = await jwtVerify(token, this.key, { issuer: "properbysel", audience: "properbysel-api" });
      return { id: String(payload.sub), roles: (payload.roles as Role[]) ?? [], mfa: payload.mfa === true, sid: typeof payload.sid === "string" ? payload.sid : undefined };
    } catch { return null; }
  }
}

/** Verifies the token and that its session is still open and its account still active. */
export async function authenticate(db: PrismaClient, tokens: TokenService, token: string): Promise<AuthUser | null> {
  const u = await tokens.verify(token);
  if (!u?.sid) return null;
  const s = await db.session.findUnique({ where: { id: u.sid }, select: { userId: true, revokedAt: true, expiresAt: true, user: { select: { blockedAt: true, deletedAt: true } } } });
  if (!s || s.userId !== u.id || s.revokedAt || s.expiresAt < new Date() || s.user.blockedAt || s.user.deletedAt) return null;
  return u;
}

export function requireUser(req: FastifyRequest): AuthUser {
  if (!req.authUser) throw unauthorized();
  return req.authUser;
}

export function requireRole(req: FastifyRequest, ...roles: Role[]): AuthUser {
  const u = requireUser(req);
  if (!u.roles.some((r) => roles.includes(r))) {
    if (u.lockedStaffRoles?.some((r) => roles.includes(r))) {
      throw new HttpError(403, "MFA_REQUIRED", "Staff tools need two-step verification. Set up an authenticator app in your profile, then sign in again.");
    }
    throw forbidden();
  }
  return u;
}

export const isStaff = (u: AuthUser | null) => !!u && u.roles.some((r) => STAFF_ROLES.includes(r));
export const isModerator = (u: AuthUser | null) => !!u && (u.roles.includes("MODERATOR") || u.roles.includes("ADMIN"));

/** Withholds staff roles from sessions that have not passed two-step verification when it is required. */
export function applyMfaPolicy(u: AuthUser | null, required: boolean): AuthUser | null {
  if (!u || !required || u.mfa) return u;
  const locked = u.roles.filter((r) => STAFF_ROLES.includes(r));
  if (!locked.length) return u;
  return { ...u, roles: u.roles.filter((r) => !STAFF_ROLES.includes(r)), lockedStaffRoles: locked };
}
