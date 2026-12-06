import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "./config";

/**
 * CSRF defence for cookie-authenticated routes (OWASP "verify origin with standard headers").
 * State-changing requests must come from this site: the Origin header must match the site's own origin,
 * or, when a browser omits Origin, Sec-Fetch-Site must say same-origin. SameSite=Lax cookies are a second layer.
 */
export function csrfReject(req: NextRequest): NextResponse | null {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return null;
  const allowed = new Set<string>([new URL(SITE_URL).origin]);
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (host) {
    const proto = req.headers.get("x-forwarded-proto") ?? req.nextUrl.protocol.replace(":", "");
    allowed.add(`${proto}://${host}`);
  }
  for (const o of (process.env.EXTRA_ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean)) allowed.add(o);
  const origin = req.headers.get("origin");
  const site = req.headers.get("sec-fetch-site");
  const ok = origin ? allowed.has(origin) : site === "same-origin";
  if (ok) return null;
  return NextResponse.json({ error: { code: "CSRF", message: "This request did not come from ProperBySel. Reload the page and try again." } }, { status: 403 });
}
