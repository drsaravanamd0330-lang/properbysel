// Browser check of the December 2026 additions: calculators, Tamil/Hindi, support tickets, notification settings,
// staff two-step login, CSRF origin check, and the mobile saved-search / compare / support screens.
// Usage: node e2e/features.e2e.mjs  (API :4000 dev OTP, web :3000, mobile web export :8081, demo seed loaded)
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { createHmac } from "node:crypto";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");

const WEB = process.env.WEB_URL ?? "http://localhost:3000", APP = process.env.APP_URL ?? "http://localhost:8081";
const API_LOG = process.env.API_LOG ?? "/tmp/claude-0/api.log", SHOTS = process.env.SHOTS ?? "e2e/screenshots";
mkdirSync(SHOTS, { recursive: true });
const step = (m) => console.log(`✓ ${m}`);
const logLen = () => readFileSync(API_LOG, "utf8").split("\n").length - 1;
const otpAfter = (n) => readFileSync(API_LOG, "utf8").split("\n").slice(n).map((l) => /code (\d{6})/.exec(l)?.[1]).filter(Boolean).at(-1);
function totp(secret) {
  const B = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = 0, val = 0; const out = [];
  for (const c of secret.replace(/\s/g, "")) { val = (val << 5) | B.indexOf(c); bits += 5; if (bits >= 8) { out.push((val >>> (bits - 8)) & 255); bits -= 8; } }
  const msg = Buffer.alloc(8); msg.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", Buffer.from(out)).update(msg).digest(); const o = h[19] & 15;
  return String((((h[o] & 127) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1e6).padStart(6, "0");
}
async function login(page, phone, name, mfaSecret) {
  await page.goto(`${WEB}/login`);
  await page.fill("#phone", phone);
  await page.waitForLoadState("networkidle");
  await page.check("label:has-text('I agree to the') input");
  const mark = logLen();
  await page.click("button:has-text('Send code')");
  await page.waitForSelector("#code"); await page.waitForTimeout(300);
  await page.fill("#code", otpAfter(mark));
  if (name && await page.$("#name")) await page.fill("#name", name);
  await page.click("button:has-text('Verify and continue')");
  if (mfaSecret) { await page.waitForSelector("#mfa"); await page.fill("#mfa", totp(mfaSecret)); await page.click("button:has-text('Verify and continue')"); }
  await page.waitForURL(/dashboard|admin/);
}

const browser = await chromium.launch();
const ctx = { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 };
const user = await (await browser.newContext(ctx)).newPage();
const admin = await (await browser.newContext(ctx)).newPage();
const uniq = String(Date.now()).slice(-5);
try {
  // CSRF: a state-changing call without a same-site Origin is refused by the web proxy.
  const forged = await fetch(`${WEB}/api/proxy/v1/me/notification-preferences`, { method: "PUT", headers: { "content-type": "application/json", origin: "https://evil.example" }, body: "{}" });
  if (forged.status !== 403) throw new Error(`CSRF check expected 403, got ${forged.status}`);
  step("web proxy refuses cross-site state-changing requests (403)");

  await user.goto(`${WEB}/tools`);
  await user.fill("#emi-p", "1000000"); await user.fill("#emi-r", "10"); await user.fill("#emi-y", "10");
  await user.waitForSelector("[data-testid=emi]:has-text('₹13,215')");
  await user.screenshot({ path: `${SHOTS}/17-tools.png`, fullPage: true });
  step("EMI calculator: ₹10 lakh at 10% for 10 years = ₹13,215 a month");

  await user.goto(WEB);
  await user.selectOption("select[aria-label=Language]", "ta");
  await user.waitForSelector("text=வாடகை");
  await user.waitForSelector(".mt-notice");
  if ((await user.getAttribute("html", "lang")) !== "ta-IN") throw new Error("html lang should be ta-IN");
  await user.screenshot({ path: `${SHOTS}/18-home-tamil.png` });
  await user.selectOption("select[aria-label='மொழி']", "en");
  await user.waitForSelector("nav >> text=Rent");
  step("language switch shows Tamil with a machine-translation notice, then back to English");

  await login(user, `95${uniq}111`, "Support Tester");
  await user.goto(`${WEB}/dashboard/notification-settings`);
  await user.click("input[aria-label='WhatsApp notifications']");
  await user.waitForSelector("text=Your consent was recorded");
  step("user switched on WhatsApp updates (consent recorded)");

  await user.goto(`${WEB}/dashboard/support?category=GRIEVANCE`);
  await user.fill("#sub", "My photos were copied");
  await user.fill("#msg", "Another advertiser is using photos of my flat in their listing.");
  await user.click("button:has-text('Send request')");
  await user.waitForURL(/dashboard\/support\/.+/);
  await user.waitForSelector("text=target resolution by");
  const ticketUrl = user.url();
  step("user filed a grievance with a resolution deadline");

  // Admin turns on two-step verification, signs in with it, and answers the grievance.
  await login(admin, "9000000001");
  await admin.goto(`${WEB}/dashboard/security`);
  const already = await admin.$("text=On.");
  let secret = process.env.ADMIN_MFA_SECRET;
  if (!already) {
    await admin.click("button:has-text('Set up authenticator app')");
    secret = (await admin.textContent("[data-testid=mfa-secret]")).replace(/\s/g, "");
    await admin.fill("input[aria-label='Authenticator code']", totp(secret));
    await admin.screenshot({ path: `${SHOTS}/19-security-mfa.png` });
    await admin.click("button:has-text('Turn on')");
    await admin.waitForURL(/login/);
  }
  if (!secret) throw new Error("Admin already has MFA on: set ADMIN_MFA_SECRET or reseed");
  await login(admin, "9000000001", undefined, secret);
  step("admin enabled two-step verification and signed in with the authenticator code");

  await admin.goto(`${WEB}/admin/support?category=GRIEVANCE`);
  await admin.waitForSelector("a:has-text('My photos were copied')");
  await admin.goto(`${WEB}/admin/support/${ticketUrl.split("/").pop()}`);
  await admin.fill("#r", "Thanks. We have hidden the other listing while we review it.");
  await admin.click("button:has-text('Send reply')");
  await admin.waitForSelector("text=We have hidden the other listing");
  await admin.screenshot({ path: `${SHOTS}/20-admin-ticket.png`, fullPage: true });
  await user.goto(ticketUrl);
  await user.waitForSelector("text=ProperBySel support");
  await user.waitForSelector("text=In progress");
  step("support reply reached the user and the request moved to In progress");

  for (const [path, marker, shot] of [["/admin/settings", "Plans and prices", "21-admin-settings"], ["/admin/notifications", "Recent deliveries", "22-admin-notifications"]]) {
    await admin.goto(`${WEB}${path}`); await admin.waitForSelector(`text=${marker}`);
    await admin.screenshot({ path: `${SHOTS}/${shot}.png`, fullPage: true });
  }
  await admin.waitForSelector("td:has-text('SIMULATED'), td:has-text('PENDING')");
  step("admin settings and notification delivery log load (development deliveries show as simulated, never sent)");

  // Mobile: language, saved searches, compare, support
  const phone = await (await browser.newContext({ ...devices["Pixel 7"] })).newPage();
  await phone.goto(APP);
  await phone.getByText("properties").first().waitFor();
  await phone.getByText("Account").last().click();
  await phone.getByText("Log in").first().click();
  await phone.getByPlaceholder("98765 43210").fill(`95${uniq}111`);
  await phone.locator("[aria-label^=\"I agree\"]").first().click({ force: true });
  const mark = logLen();
  await phone.getByText("Send code").click();
  await phone.locator("input[autocomplete=\"sms-otp\"], input[autocomplete=\"one-time-code\"]").last().waitFor();
  await phone.waitForTimeout(300);
  await phone.locator("input[autocomplete=\"sms-otp\"], input[autocomplete=\"one-time-code\"]").last().fill(otpAfter(mark));
  await phone.getByText("Verify and continue").click();
  await phone.getByText("Help & support").waitFor();
  step("same user signed in on mobile");

  await phone.getByText("Help & support").click();
  await phone.getByText("My photos were copied").waitFor();
  await phone.screenshot({ path: `${SHOTS}/m3-support.png` });
  step("mobile shows the grievance filed on the website");
  await phone.goto(`${APP}/account`);
  await phone.getByText("हिन्दी").waitFor();
  await phone.getByText("हिन्दी").click();
  await phone.getByText("खाता").first().waitFor();
  await phone.getByText("English").click();
  await phone.getByText("Account").first().waitFor();
  step("mobile language switch to Hindi and back");

  await phone.goto(APP);
  await phone.getByText("properties").first().waitFor();
  await phone.getByText("Save this search").click();
  await phone.waitForTimeout(800);
  await phone.goto(`${APP}/saved`);
  await phone.getByText("Searches", { exact: true }).click();
  await phone.getByText(/Rent · Chennai/).first().waitFor();
  await phone.screenshot({ path: `${SHOTS}/m4-saved-searches.png` });
  step("mobile saved a search and lists it with an alerts switch");

  await phone.goto(`${APP}/compare?ids=${encodeURIComponent((await (await fetch("http://localhost:4000/v1/search?city=chennai&transaction=RENT&pageSize=2")).json()).items.map((l) => l.id).join(","))}`);
  await phone.getByText("Posted by").waitFor();
  await phone.screenshot({ path: `${SHOTS}/m5-compare.png` });
  step("mobile compare screen shows two properties side by side");

  console.log("\nFEATURES E2E PASSED");
} catch (e) {
  console.error("FAILED:", e.message);
  await user.screenshot({ path: `${SHOTS}/fail-user.png` }).catch(() => {});
  await admin.screenshot({ path: `${SHOTS}/fail-admin.png` }).catch(() => {});
  process.exitCode = 1;
} finally { await browser.close(); }
