// Browser check of property types, photo order and verification requests, from the admin's edit to the buyer's page.
// Usage: node e2e/mvp.e2e.mjs  (API :4000 with dev OTP, web :3000, demo seed loaded, admin without two-step verification)
// With a mobile web export on APP_URL it also moves photos in the app; without one that step is skipped and says so.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const sharp = createRequire(new URL("../apps/api/package.json", import.meta.url))("sharp");

const WEB = process.env.WEB_URL ?? "http://localhost:3000", APP = process.env.APP_URL;
const API_LOG = process.env.API_LOG ?? "/tmp/claude-0/api.log", SHOTS = process.env.SHOTS ?? "e2e/screenshots";
mkdirSync(SHOTS, { recursive: true });
const step = (m) => console.log(`✓ ${m}`);
const logLen = () => readFileSync(API_LOG, "utf8").split("\n").length - 1;
const otpAfter = (n) => readFileSync(API_LOG, "utf8").split("\n").slice(n).map((l) => /code (\d{6})/.exec(l)?.[1]).filter(Boolean).at(-1);
async function login(page, phone, name) {
  await page.goto(`${WEB}/login`);
  await page.fill("#phone", phone);
  await page.waitForLoadState("networkidle");
  await page.check("label:has-text('I agree to the') input");
  const mark = logLen();
  await page.click("button:has-text('Send code')");
  await page.waitForSelector("#code"); await page.waitForTimeout(300);
  await page.fill("#code", otpAfter(mark));
  if (name) await page.fill("#name", name);
  await page.click("button:has-text('Verify and continue')");
  await page.waitForURL(/dashboard|admin/);
}
const expect = (ok, m) => { if (!ok) throw new Error(m); };

const browser = await chromium.launch();
const ctx = { viewport: { width: 1280, height: 900 } };
const admin = await (await browser.newContext(ctx)).newPage(), owner = await (await browser.newContext(ctx)).newPage();
const uniq = String(Date.now()).slice(-5), typeName = `Row house ${uniq}`, title = `MVP test house ${uniq} near Adyar`, ownerPhone = `94${uniq}111`;
try {
  // Admin adds a property type with two questions and puts it on offer.
  await login(admin, "9000000001");
  await admin.goto(`${WEB}/admin/categories`);
  await admin.fill("#new-l", typeName);
  await admin.click("button:text-is('Add')");
  const card = admin.locator("section", { has: admin.locator(`b:text-is("${typeName}")`) });
  await card.locator("button:has-text('Add a question')").click();
  await card.locator("input[placeholder='e.g. Facing']").fill("Facing");
  await card.locator("select").first().selectOption("CHOICE");
  await card.locator("textarea").fill("East\nWest\nNorth");
  await card.locator("label:has-text('Must be answered') input").check();
  await card.locator("button:has-text('Add a question')").click();
  await card.locator("input[placeholder='e.g. Facing']").nth(1).fill("Shared walls");
  await card.locator("select").nth(1).selectOption("NUMBER");
  await admin.screenshot({ path: `${SHOTS}/26-admin-property-type.png`, fullPage: true });
  await card.locator("button:has-text('Save and put on offer')").click();
  await admin.waitForSelector(`text=${typeName} is now on offer`);
  await card.locator("text=extra questions: 2").waitFor();
  step("admin added a property type with two extra questions and put it on offer");

  // Owner posts one.
  await login(owner, ownerPhone, "MVP Owner");
  await owner.goto(`${WEB}/post-property`);
  await owner.click("button:has-text('Start a new listing')");
  await owner.waitForURL(/post-property\/\w+/);
  const listingId = owner.url().split("/").pop();
  const next = () => owner.click("button:has-text('Save and continue')");
  await owner.click("button.choice:has-text('Owner')"); await owner.click("button.choice:has-text('Rent out')"); await next();
  await owner.click(`button.choice:has-text('${typeName}')`); await next();
  await owner.selectOption("#city", { label: "Chennai" });
  await owner.waitForFunction(() => document.querySelectorAll("#loc option").length > 1);
  await owner.selectOption("#loc", { label: "Adyar" }); await owner.fill("#addr", "7 Hidden Lane"); await next();
  await owner.fill("#title", title); await owner.fill("#desc", "Quiet row house with a small garden, close to the bus depot and schools.");
  await owner.fill("#bedrooms", "3"); await owner.fill("#bathrooms", "2"); await owner.selectOption("#furn", "UNFURNISHED"); await owner.fill("#carpetAreaSqft", "1400");
  await owner.fill("#x-c_shared_walls", "2");
  await owner.screenshot({ path: `${SHOTS}/27-wizard-extra-questions.png`, fullPage: true });
  await next();
  await owner.fill("#rentPaise", "42000"); await next();
  const files = [];
  for (const [name, background] of [["red", "#B3261E"], ["green", "#009B81"], ["blue", "#0B2039"]]) files.push({ name: `${name}.png`, mimeType: "image/png", buffer: await sharp({ create: { width: 900, height: 600, channels: 3, background } }).png().toBuffer() });
  await owner.setInputFiles("input[type=file][accept^='image']", files);
  await owner.locator(".photo-grid li").nth(2).waitFor();
  const order = () => owner.locator(".photo-grid img").evaluateAll((els) => els.map((e) => e.getAttribute("src")));
  const [red, green, blue] = await order();
  const saved = () => owner.waitForResponse((r) => r.url().endsWith("/media/order") && r.ok());
  await Promise.all([saved(), owner.click("button[aria-label='Move photo 1 later']")]);
  expect((await order()).join() === [green, red, blue].join(), "arrow did not move the photo");
  expect((await owner.evaluate(() => document.activeElement?.getAttribute("aria-label"))) === "Move photo 2 later", "keyboard focus was lost after moving a photo");
  await owner.waitForSelector("text=Photo moved to position 2 of 3");
  await Promise.all([saved(), owner.locator(".photo-grid li").nth(2).dragTo(owner.locator(".photo-grid li").nth(0))]);
  expect((await order()).join() === [blue, green, red].join(), "dragging did not move the photo");
  await owner.screenshot({ path: `${SHOTS}/28-photo-order.png`, fullPage: true });
  await owner.reload();
  await owner.locator(".photo-grid li").nth(2).waitFor();
  expect((await order()).join() === [blue, green, red].join(), "photo order was not kept after a reload");
  step("owner reordered photos with an arrow and by dragging; the order survives a reload");

  if (APP) {
    const phone = await (await browser.newContext({ ...devices["Pixel 7"] })).newPage();
    await phone.goto(APP);
    await phone.getByText("properties").first().waitFor();
    await phone.getByText("Account").last().click();
    await phone.getByText("Log in").first().click();
    await phone.getByPlaceholder("98765 43210").fill(ownerPhone);
    await phone.locator("[aria-label^=\"I agree\"]").first().click({ force: true });
    const mark = logLen();
    await phone.getByText("Send code").click();
    const code = phone.locator("input[autocomplete=\"sms-otp\"], input[autocomplete=\"one-time-code\"]").last();
    await code.waitFor(); await phone.waitForTimeout(300); await code.fill(otpAfter(mark));
    await phone.getByText("Verify and continue").click();
    await phone.getByText("Help & support").waitFor();
    await phone.goto(`${APP}/listing/${listingId}`);
    await phone.getByText("Cover photo").waitFor();
    await Promise.all([phone.waitForResponse((r) => r.url().endsWith("/media/order") && r.request().method() === "PUT" && r.ok()), phone.getByLabel("Move photo 1 later").click()]);
    await phone.screenshot({ path: `${SHOTS}/m6-photo-order.png` });
    await phone.getByText("4. Details").click();
    await phone.getByText("Shared walls (optional)").waitFor();
    await phone.getByRole("button", { name: "North" }).waitFor();
    await owner.reload();
    await owner.locator(".photo-grid li").nth(2).waitFor();
    expect((await order()).join() === [green, blue, red].join(), "the app's photo order did not reach the website");
    await Promise.all([saved(), owner.click("button[aria-label='Make photo 2 the cover']")]);
    step("the app moves photos and asks the new questions; the website shows the same order");
  } else console.log("- mobile app step skipped: APP_URL is not set");

  await next();
  await owner.check("label:has-text('I confirm the details are accurate') input"); await next();
  await owner.click("button:has-text('Submit for review')");
  await owner.waitForSelector("text=Choose: Facing");
  await owner.click("li:has-text('Choose: Facing') button:has-text('Fix')");
  await owner.selectOption("#x-c_facing", "East"); await owner.waitForSelector("text=All changes saved");
  await owner.click("button:has-text('8. Review')"); await owner.click("button:has-text('Submit for review')");
  await owner.waitForSelector("h1:has-text('Submitted for review')");
  step("a required extra question blocks submission until it is answered");

  // Owner asks for both checks.
  await owner.goto(`${WEB}/dashboard`);
  await owner.click(`tr:has-text("${title}") >> text=Get checked`);
  const visit = owner.locator("[data-testid=PROPERTY_VISITED]"), docs = owner.locator("[data-testid=DOCUMENTS_REVIEWED]");
  await visit.locator("textarea").fill("Weekday evenings");
  await visit.locator("button:has-text('Ask for this check')").click();
  await visit.locator("text=Waiting for our staff").waitFor();
  expect(await docs.locator("button:has-text('Ask for this check')").isDisabled(), "a document check needs a document first");
  await docs.locator("input[type=file]").setInputFiles({ name: "patta.png", mimeType: "image/png", buffer: files[0].buffer });
  await docs.locator("li:has-text('patta.png')").waitFor();
  await docs.locator("button:has-text('Ask for this check')").click();
  await docs.locator("text=Waiting for our staff").waitFor();
  await owner.screenshot({ path: `${SHOTS}/29-verification-owner.png`, fullPage: true });
  step("owner asked for a visit and, after uploading a paper, a document review");

  // Staff ask a question, then approve the visit and decline the papers, and publish.
  await admin.goto(`${WEB}/admin/verifications`);
  await admin.locator(`tr:has-text("${title}")`).nth(1).waitFor();
  await admin.screenshot({ path: `${SHOTS}/30-verification-queue.png`, fullPage: true });
  await admin.locator(`tr:has-text("${title}") >> text=Open`).first().click();
  const reqCard = (name) => admin.locator("[data-testid=check-request]", { hasText: name });
  await reqCard("property visit").locator("textarea").fill("Which gate should we use?");
  await reqCard("property visit").locator("button:has-text('Ask for more')").click();
  await admin.waitForSelector("text=Waiting for the advertiser. You asked: Which gate");
  await reqCard("document review").locator("textarea").fill("The photo is not readable. Please scan it.");
  await reqCard("document review").locator("button:has-text('Decline check')").click();
  await reqCard("document review").waitFor({ state: "detached" });
  await owner.reload();
  await visit.locator("text=Which gate should we use?").waitFor();
  await docs.locator("text=Not completed").waitFor();
  await visit.locator("textarea").fill("The north gate, please."); await visit.locator("button:has-text('Send reply')").click();
  await visit.locator("text=Waiting for our staff").waitFor();
  await admin.reload();
  await reqCard("property visit").locator("text=The north gate").waitFor();
  await reqCard("property visit").locator("textarea").fill("Visited today, matches the photos.");
  await admin.screenshot({ path: `${SHOTS}/31-verification-staff.png`, fullPage: true });
  await reqCard("property visit").locator("button:has-text('Approve check')").click();
  await reqCard("property visit").waitFor({ state: "detached" });
  await admin.click("button:has-text('Approve and publish')");
  await admin.waitForURL(`${WEB}/admin`);
  step("staff asked a question, got the reply, approved the visit, declined the papers and published");

  await owner.goto(`${WEB}/dashboard`);
  const href = await owner.locator(`tr:has-text("${title}") >> a:has-text("View public page")`).getAttribute("href");
  const guest = await (await browser.newContext({ viewport: { width: 360, height: 740 } })).newPage();
  await guest.goto(`${WEB}${href}`);
  for (const t of ["Property visit completed", typeName, "Facing", "East", "Shared walls"]) await guest.locator(`text=${t}`).first().waitFor();
  const html = await guest.content();
  for (const bad of ["Documents reviewed", "Hidden Lane", "matches the photos", "north gate"]) expect(!html.includes(bad), `public page shows "${bad}"`);
  expect(`/api/proxy${await guest.locator(".gallery img").first().getAttribute("src")}` === blue, "the chosen cover is not first on the public page");
  await guest.screenshot({ path: `${SHOTS}/32-public-extra-details.png`, fullPage: true });
  step("the public page shows the chosen cover, the new details and only the approved check");

  for (const [page, path] of [[owner, `/dashboard/verification/${listingId}`], [owner, `/post-property/${listingId}`], [admin, "/admin/categories"], [admin, "/admin/verifications"], [guest, href]]) {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`${WEB}${path}`); await page.waitForLoadState("networkidle");
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over <= 0, `${path} is ${over}px too wide at 360px`);
  }
  step("the new screens fit a 360px phone");

  // Hide the type again: gone from the form, the live listing stays.
  await admin.setViewportSize({ width: 1280, height: 900 });
  await admin.goto(`${WEB}/admin/categories`);
  await card.locator("button:text-is('Edit')").click();
  await card.locator("button:has-text('Save and hide from people')").click();
  await admin.waitForSelector(`text=${typeName} is hidden. Listings that use it stay live.`);
  expect((await guest.reload()).status() === 200, "the live listing disappeared with its type");
  await owner.goto(`${WEB}/post-property`);
  await owner.click("button:has-text('Start a new listing')");
  await owner.waitForURL(/post-property\/\w+/);
  await owner.click("button:has-text('2. Property type')");
  await owner.waitForSelector("button.choice:has-text('Villa')");
  expect((await owner.locator(`button.choice:has-text('${typeName}')`).count()) === 0, "a hidden type is still on offer");
  step("hiding the type removes it from the form and keeps the live listing");
  console.log("\nMVP E2E PASSED");
} catch (e) {
  console.error("FAILED:", e.message);
  await owner.screenshot({ path: `${SHOTS}/fail-mvp-owner.png`, fullPage: true }).catch(() => {});
  await admin.screenshot({ path: `${SHOTS}/fail-mvp-admin.png`, fullPage: true }).catch(() => {});
  process.exitCode = 1;
} finally { await browser.close(); }
