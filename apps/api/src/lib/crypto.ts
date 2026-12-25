import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";

export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = (bytes = 32) => randomBytes(bytes).toString("base64url");
export const sixDigitCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

/** Ten characters from an alphabet without 0/O, 1/I/L or U, shown as ABCDE-FGHJK. About 49 bits. */
const RECOVERY_ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
export const recoveryCode = () => Array.from({ length: 10 }, (_, i) => (i === 5 ? "-" : "") + RECOVERY_ALPHABET[randomInt(RECOVERY_ALPHABET.length)]).join("");
export const hashRecoveryCode = (userId: string, code: string) => sha256(`recovery:${userId}:${code.replace(/-/g, "").toUpperCase()}`);

export function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a), bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Short-lived signed token for private file access. */
export function signFileToken(secret: string, key: string, ttlSeconds = 300): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = Buffer.from(JSON.stringify({ k: key, e: exp })).toString("base64url");
  const sig = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyFileToken(secret: string, token: string): string | null {
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", secret).update(payload).digest("base64url");
  if (!safeEqual(sig, expected)) return null;
  const { k, e } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { k: string; e: number };
  return e > Date.now() / 1000 ? k : null;
}
