import type { FastifyInstance } from "fastify";
import { otpRequestSchema, otpVerifySchema, refreshSchema, profileSchema, mfaCodeSchema } from "@pbs/validation";
import { STAFF_ROLES } from "@pbs/domain";
import { newTotpSecret, otpauthUri, sealSecret, openSecret, verifyTotp } from "../lib/totp";
import type { Role } from "@pbs/domain";
import type { AppContext } from "../context";
import { sha256, sixDigitCode, randomToken, safeEqual, recoveryCode, hashRecoveryCode } from "../lib/crypto";
import { HttpError, unauthorized } from "../lib/errors";
import { requireUser } from "../lib/auth";
import { audit } from "../lib/audit";
import { assertAnotherAdmin } from "../lib/admins";

const OTP_WINDOW_MIN = 10;
const OTP_MAX_PER_WINDOW = 5;
const RECOVERY_CODES = 8;

export async function authRoutes(app: FastifyInstance, ctx: AppContext) {
  const { db, cfg, tokens, otp } = ctx;

  async function issueSession(userId: string, userAgent?: string, mfa = false) {
    const roles = (await db.userRole.findMany({ where: { userId } })).map((r) => r.role as Role);
    const refreshToken = randomToken();
    const session = await db.session.create({
      data: { userId, refreshTokenHash: sha256(refreshToken), userAgent: userAgent?.slice(0, 200), mfaVerified: mfa, expiresAt: new Date(Date.now() + cfg.REFRESH_TOKEN_TTL_DAYS * 86400_000) },
    });
    return { accessToken: await tokens.sign({ id: userId, roles, mfa, sid: session.id }), refreshToken, roles };
  }
  ctx.issueSession = issueSession;

  /** Replaces any earlier recovery codes. The plain codes are returned once and never stored. */
  async function newRecoveryCodes(userId: string) {
    const codes = Array.from({ length: RECOVERY_CODES }, recoveryCode);
    await db.$transaction([
      db.mfaRecoveryCode.deleteMany({ where: { userId } }),
      db.mfaRecoveryCode.createMany({ data: codes.map((c) => ({ userId, codeHash: hashRecoveryCode(userId, c) })) }),
    ]);
    return codes;
  }

  // Per-IP limits. Automated tests share one IP for every simulated user, so the IP limit is relaxed there only;
  // the per-phone limit below still applies everywhere.
  const ipLimit = (n: number) => (cfg.APP_ENV === "test" ? n * 50 : n);

  app.post("/v1/auth/otp/request", { config: { rateLimit: { max: ipLimit(10), timeWindow: "10 minutes" } } }, async (req) => {
    const { phone } = otpRequestSchema.parse(req.body);
    const recent = await db.otpChallenge.count({ where: { phone, createdAt: { gt: new Date(Date.now() - OTP_WINDOW_MIN * 60_000) } } });
    if (recent >= OTP_MAX_PER_WINDOW) throw new HttpError(429, "OTP_LIMIT", "Too many codes requested. Try again in a few minutes.");
    const code = sixDigitCode();
    await db.otpChallenge.create({ data: { phone, codeHash: sha256(`${phone}:${code}`), expiresAt: new Date(Date.now() + cfg.OTP_TTL_SECONDS * 1000), ipHash: sha256(req.ip).slice(0, 16) } });
    await otp.send(phone, code);
    return { sent: true, provider: otp.name === "dev" ? "development (code shown in API log)" : otp.name, expiresInSeconds: cfg.OTP_TTL_SECONDS };
  });

  app.post("/v1/auth/otp/verify", { config: { rateLimit: { max: ipLimit(20), timeWindow: "10 minutes" } } }, async (req) => {
    const { phone, code, name, mfaCode } = otpVerifySchema.parse(req.body);
    const ch = await db.otpChallenge.findFirst({ where: { phone, consumedAt: null }, orderBy: { createdAt: "desc" } });
    if (!ch || ch.expiresAt < new Date()) throw new HttpError(400, "OTP_EXPIRED", "This code has expired. Request a new one.");
    if (ch.attempts >= cfg.OTP_MAX_ATTEMPTS) throw new HttpError(429, "OTP_ATTEMPTS", "Too many wrong attempts. Request a new code.");
    if (!safeEqual(ch.codeHash, sha256(`${phone}:${code}`))) {
      await db.otpChallenge.update({ where: { id: ch.id }, data: { attempts: { increment: 1 } } });
      throw new HttpError(400, "OTP_INVALID", "That code is not correct.");
    }
    let user = await db.user.findUnique({ where: { phone } });
    if (user?.blockedAt || user?.deletedAt) throw new HttpError(403, "ACCOUNT_UNAVAILABLE", "This account is not available. Contact support.");
    // Second step for accounts with an authenticator app. Checked before the SMS code is consumed so the user can retry.
    let mfa = false;
    if (user?.mfaEnabledAt && user.mfaSecret) {
      if (!mfaCode) throw new HttpError(401, "MFA_REQUIRED", "Enter the 6-digit code from your authenticator app");
      const isTotp = /^\d{6}$/.test(mfaCode);
      // Marking the recovery code used is atomic, so the same code cannot open two sessions.
      const accepted = isTotp
        ? verifyTotp(openSecret(cfg.JWT_SECRET, user.mfaSecret), mfaCode)
        : (await db.mfaRecoveryCode.updateMany({ where: { userId: user.id, codeHash: hashRecoveryCode(user.id, mfaCode), usedAt: null }, data: { usedAt: new Date() } })).count === 1;
      if (accepted && !isTotp) await audit(db, user.id, "MFA_RECOVERY_CODE_USED", "User", user.id);
      if (!accepted) {
        await db.otpChallenge.update({ where: { id: ch.id }, data: { attempts: { increment: 1 } } });
        throw new HttpError(400, "MFA_INVALID", "The authenticator code is not correct");
      }
      mfa = true;
    }
    await db.otpChallenge.update({ where: { id: ch.id }, data: { consumedAt: new Date() } });
    const isNew = !user;
    if (!user) {
      user = await db.user.create({ data: { phone, phoneVerifiedAt: new Date(), name: name ?? null, roles: { create: [{ role: "USER" }] } } });
      await audit(db, user.id, "USER_SIGNUP", "User", user.id);
    } else if (!user.phoneVerifiedAt) {
      await db.user.update({ where: { id: user.id }, data: { phoneVerifiedAt: new Date() } });
    }
    const session = await issueSession(user.id, req.headers["user-agent"], mfa);
    return { ...session, user: { id: user.id, name: user.name, phone: user.phone }, isNew };
  });

  app.post("/v1/auth/refresh", async (req) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    const s = await db.session.findUnique({ where: { refreshTokenHash: sha256(refreshToken) } });
    if (!s || s.revokedAt || s.expiresAt < new Date()) throw unauthorized("Session expired. Please sign in again.");
    // Rotate in place: the session keeps its id, and the old refresh token stops working. The hash in the filter makes reuse fail.
    const next = randomToken(), now = new Date();
    const rotated = await db.session.updateMany({
      where: { id: s.id, refreshTokenHash: s.refreshTokenHash, revokedAt: null },
      data: { refreshTokenHash: sha256(next), lastUsedAt: now, expiresAt: new Date(now.getTime() + cfg.REFRESH_TOKEN_TTL_DAYS * 86400_000) },
    });
    if (!rotated.count) throw unauthorized("Session expired. Please sign in again.");
    const roles = (await db.userRole.findMany({ where: { userId: s.userId } })).map((r) => r.role as Role);
    return { accessToken: await tokens.sign({ id: s.userId, roles, mfa: s.mfaVerified, sid: s.id }), refreshToken: next, roles };
  });

  app.post("/v1/auth/logout", async (req) => {
    const { refreshToken } = refreshSchema.parse(req.body);
    await db.session.updateMany({ where: { refreshTokenHash: sha256(refreshToken), revokedAt: null }, data: { revokedAt: new Date() } });
    return { ok: true };
  });

  app.get("/v1/me", async (req) => {
    const u = requireUser(req);
    const user = await db.user.findUniqueOrThrow({ where: { id: u.id }, include: { roles: true, _count: { select: { recoveryCodes: { where: { usedAt: null } } } } } });
    return {
      id: user.id, name: user.name, phone: user.phone, email: user.email, locale: user.locale,
      roles: u.roles, lockedStaffRoles: u.lockedStaffRoles ?? [],
      mfa: { enabled: !!user.mfaEnabledAt, thisSession: !!u.mfa, requiredForStaff: cfg.STAFF_MFA_REQUIRED === "true", recoveryCodesLeft: user._count.recoveryCodes },
    };
  });

  app.put("/v1/me/locale", async (req) => {
    const u = requireUser(req);
    const { locale } = profileSchema.pick({ locale: true }).required().parse(req.body);
    await db.user.update({ where: { id: u.id }, data: { locale } });
    return { locale };
  });

  // ---------- Two-step verification (authenticator app); required for staff outside development ----------
  app.post("/v1/me/mfa/setup", async (req) => {
    const u = requireUser(req);
    const user = await db.user.findUniqueOrThrow({ where: { id: u.id } });
    if (user.mfaEnabledAt) throw new HttpError(409, "MFA_ALREADY_ON", "Two-step verification is already on");
    const secret = newTotpSecret();
    await db.user.update({ where: { id: u.id }, data: { mfaSecret: sealSecret(cfg.JWT_SECRET, secret) } });
    return { secret, otpauthUri: otpauthUri(secret, user.phone.slice(-4).padStart(user.phone.length, "•")) };
  });

  app.post("/v1/me/mfa/enable", { config: { rateLimit: { max: 10, timeWindow: "10 minutes" } } }, async (req) => {
    const u = requireUser(req);
    const { code } = mfaCodeSchema.parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: u.id } });
    if (user.mfaEnabledAt) throw new HttpError(409, "MFA_ALREADY_ON", "Two-step verification is already on");
    if (!user.mfaSecret) throw new HttpError(400, "MFA_NOT_SET_UP", "Start the setup first");
    if (!verifyTotp(openSecret(cfg.JWT_SECRET, user.mfaSecret), code)) throw new HttpError(400, "MFA_INVALID", "The authenticator code is not correct");
    await db.$transaction([
      db.user.update({ where: { id: u.id }, data: { mfaEnabledAt: new Date() } }),
      db.session.updateMany({ where: { userId: u.id, revokedAt: null }, data: { revokedAt: new Date() } }),
    ]);
    const recoveryCodes = await newRecoveryCodes(u.id);
    await audit(db, u.id, "MFA_ENABLED", "User", u.id);
    return { enabled: true, reLoginRequired: true, recoveryCodes };
  });

  app.post("/v1/me/mfa/recovery-codes", { config: { rateLimit: { max: 10, timeWindow: "10 minutes" } } }, async (req) => {
    const u = requireUser(req);
    const { code } = mfaCodeSchema.parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: u.id } });
    if (!user.mfaEnabledAt || !user.mfaSecret) throw new HttpError(409, "MFA_OFF", "Two-step verification is not on");
    if (!verifyTotp(openSecret(cfg.JWT_SECRET, user.mfaSecret), code)) throw new HttpError(400, "MFA_INVALID", "The authenticator code is not correct");
    const recoveryCodes = await newRecoveryCodes(u.id);
    await audit(db, u.id, "MFA_RECOVERY_CODES_RENEWED", "User", u.id);
    return { recoveryCodes };
  });

  app.post("/v1/me/mfa/disable", { config: { rateLimit: { max: 10, timeWindow: "10 minutes" } } }, async (req) => {
    const u = requireUser(req);
    const { code } = mfaCodeSchema.parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: u.id }, include: { roles: true } });
    if (!user.mfaEnabledAt || !user.mfaSecret) throw new HttpError(409, "MFA_OFF", "Two-step verification is not on");
    if (cfg.STAFF_MFA_REQUIRED === "true" && user.roles.some((r) => STAFF_ROLES.includes(r.role as Role))) throw new HttpError(409, "MFA_REQUIRED_FOR_STAFF", "Staff accounts must keep two-step verification on");
    if (!verifyTotp(openSecret(cfg.JWT_SECRET, user.mfaSecret), code)) throw new HttpError(400, "MFA_INVALID", "The authenticator code is not correct");
    await db.$transaction([
      db.user.update({ where: { id: u.id }, data: { mfaEnabledAt: null, mfaSecret: null } }),
      db.mfaRecoveryCode.deleteMany({ where: { userId: u.id } }),
    ]);
    await audit(db, u.id, "MFA_DISABLED", "User", u.id);
    return { enabled: false };
  });

  app.patch("/v1/me", async (req) => {
    const u = requireUser(req);
    const body = profileSchema.parse(req.body);
    const user = await db.user.update({ where: { id: u.id }, data: { name: body.name, email: body.email || null, ...(body.locale ? { locale: body.locale } : {}) } });
    return { id: user.id, name: user.name, phone: user.phone, email: user.email, locale: user.locale };
  });

  /**
   * Account deletion (required by Google Play and the App Store). Closes listings, signs out everywhere and
   * removes personal profile data. Paid-order records and the audit trail are kept for legal retention;
   * messages already sent stay visible to the other person under "Deleted user".
   */
  app.delete("/v1/me", async (req) => {
    const u = requireUser(req);
    const { confirm } = (req.body ?? {}) as { confirm?: string };
    if (confirm !== "DELETE") throw new HttpError(400, "CONFIRM_REQUIRED", 'Send {"confirm":"DELETE"} to delete your account');
    const now = new Date();
    await db.$transaction(async (tx) => {
      if (await tx.userRole.findUnique({ where: { userId_role: { userId: u.id, role: "ADMIN" } } })) await assertAnotherAdmin(tx, u.id);
      await tx.listing.updateMany({ where: { ownerId: u.id, status: { notIn: ["ARCHIVED", "SOLD", "RENTED"] } }, data: { status: "ARCHIVED", closedAt: now, featuredUntil: null } });
      await tx.verificationRequest.updateMany({ where: { requesterId: u.id, openKey: { not: null } }, data: { status: "CANCELLED", openKey: null } });
      await tx.session.updateMany({ where: { userId: u.id, revokedAt: null }, data: { revokedAt: now } });
      await tx.pushToken.deleteMany({ where: { userId: u.id } });
      await tx.savedSearch.deleteMany({ where: { userId: u.id } });
      await tx.notificationPreference.deleteMany({ where: { userId: u.id } });
      await tx.notificationDelivery.deleteMany({ where: { userId: u.id, status: "PENDING" } });
      await tx.mfaRecoveryCode.deleteMany({ where: { userId: u.id } });
      await tx.favourite.deleteMany({ where: { userId: u.id } });
      await tx.userRole.deleteMany({ where: { userId: u.id } });
      await tx.user.update({ where: { id: u.id }, data: { name: null, email: null, phone: `deleted:${u.id}`, mfaSecret: null, deletedAt: now } });
    });
    await audit(db, u.id, "USER_DELETED_SELF", "User", u.id);
    return { deleted: true };
  });
}
