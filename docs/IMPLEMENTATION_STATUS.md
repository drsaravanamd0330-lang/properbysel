# Implementation status

Updated 2026-12-25. Key: **Tested** = covered by an automated test that passed · **Implemented** = built and used manually, no dedicated test · **Simulated** = development substitute only · **Not started** · **Blocked** = needs an external account or decision.

## Phase 1–2: first workflow (account → draft → submit → moderate → publish → search → enquire → inbox)

| Area | Status | Notes |
|---|---|---|
| Phone OTP login, sessions, refresh rotation | Tested | OTP delivery is **Simulated** (dev provider). Real SMS needs MSG91 or Twilio plus DLT template registration. |
| Production guard against dev OTP / weak secret / local storage / sandbox payments | Tested | `apps/api/src/config.ts` |
| Listing wizard (8 steps, autosave, resume) | Tested | API tests + browser E2E. Category-specific fields for residential, land, commercial. |
| Listing lifecycle and audit log | Tested | Single transition table in `packages/domain`. Material edits return to review. |
| Photo upload (type/size checks, EXIF/GPS stripped, resized) | Tested | |
| Private documents with 5-minute signed links | Tested | Owner and moderators only; moderator access is audit-logged. |
| Moderation queue: approve / request changes / reject | Tested | Owner notified in-app. |
| Public search: filters, sort, pagination, shareable URLs | Tested | Bounding-box map filter implemented, not separately tested. |
| Map view with approximate locations | Implemented | OpenStreetMap tiles; production needs a tile provider agreement for volume. |
| Property page (SSR, metadata, JSON-LD, 410 for closed listings) | Implemented | Demo listings are noindex. |
| Enquiries (idempotent), messaging, advertiser inbox, lead stages | Tested | |
| Visit requests (accept/decline/reschedule/cancel/complete) | Tested | |
| Favourites, notifications (in-app), reporting a listing | Implemented | Email/SMS/push/WhatsApp adapters not started. |
| Listing expiry job | Tested | Runs every 15 minutes in the API process. |
| Draft policy pages | Implemented | Marked "Draft for professional review". |
| Rate limits | Implemented | Global and per-route; OTP limited per phone. |

## Phase 3: mobile app

| Area | Status | Notes |
|---|---|---|
| Expo app: search, details, login, post listing with photos, inbox, chat, visits, favourites, account | Tested | Exported web build driven at phone size against the real API (`e2e/mobile.e2e.mjs`). Android and iOS JS bundles compile. |
| Native Android/iOS builds, device testing | Blocked | Needs Expo/EAS account; iOS also needs an Apple Developer account. See docs/MOBILE.md. |
| Push notifications | Implemented (client + token storage) | Sending from the server not built; needs EAS project + FCM/APNs credentials. |
| Deep links | Implemented | `properbysel://` scheme. Universal links need the production domain. |

## Phase 4a: monetization

| Area | Status | Notes |
|---|---|---|
| Plans (featured 7/30 days, Agent Pro monthly, photoshoot behind a feature flag) | Tested | Prices are assumptions (docs/ASSUMPTIONS.md, launch prices), exclusive of 18% GST. |
| Orders, GST calculation, receipt numbering per financial year | Tested | Receipt says "not a tax invoice" until `BUSINESS_GSTIN` is set. Tax treatment needs a CA's review. |
| Sandbox payment provider and checkout page | Tested (**Simulated**) | Refused when `APP_ENV=production`. No real money moves. |
| Signed webhooks, exactly-once fulfilment, amount check | Tested | Benefits are only granted from a verified webhook, never from the browser return URL. |
| Featured placement (stacking, expiry, refunds revoke) | Tested | Max 3 sponsored results, labelled "Sponsored". |
| Razorpay adapter | Implemented, **not run** | Needs a Razorpay merchant account and keys. Refunds are issued in the Razorpay dashboard; the webhook syncs them. |
| Web: pricing, feature a listing, orders, receipt, admin orders/refunds/flags | Tested | Browser E2E buys a featured placement through the sandbox. |
| Mobile: feature a listing, order status | Implemented | Opens checkout in the browser and returns via `properbysel://order/<id>`. Type-checked; not driven by E2E. |
| Agent Pro listing quota enforcement | Not started | Entitlement is recorded; quota is not yet enforced at publish time. |

## Phase 4b: admin tools, saved searches, comparison

| Area | Status | Notes |
|---|---|---|
| Reports queue: start review, dismiss, take down (owner must fix and resubmit) | Tested | Support can view; only moderators and admins act. Owner gets an in-app notice. |
| Users and roles: search, grant/remove roles, block/unblock with a reason | Tested | Role changes and blocks revoke all sessions. Support sees masked phone numbers. Admins cannot remove their own admin role. |
| Audit log viewer with filters and paging | Tested | Every listing transition, moderation decision, payment, refund, role change and block is recorded. |
| Launch metrics (live listings, enquiries, review time, reports, revenue) | Tested | Demo data excluded. |
| Saved searches with in-app alerts every 15 minutes | Tested | One notification per search per run; atomic claim prevents duplicates. Email/SMS alerts not started. Web only; not yet in the mobile app. |
| Compare up to 4 properties | Tested | Web only. Hidden or closed listings are reported as unavailable. |
| Admin MFA | Not started | Strongly recommended before launch; `mfaSecret` column exists. |

## Phase 4c: delivery and operations

| Area | Status | Notes |
|---|---|---|
| CI workflow (typecheck, tests, web build, mobile bundle export, browser E2E) | Tested on GitHub Actions | `.github/workflows/ci.yml`; first green run 26 Nov 2026 (run 45830770655). |
| S3-compatible storage adapter | Tested against a fake client | Needs a real bucket to verify. |
| MSG91 OTP adapter | Tested against a fake HTTP client | Needs an MSG91 account and a DLT-approved template. Twilio is not implemented. |
| Account deletion (web, mobile, API) | Tested (API) | Required by both app stores. |
| Backup, restore and restore drill scripts | Tested locally | Acceptance #15. |
| Dockerfiles and production compose example | Images built and run (6 Dec 2026) | Both images built; API ran migrations, seed and server; site served search, property pages and photos. The API image's apt step (openssl) could not be fetched in the build sandbox, so verify it on the first real build. Compose file not run. |
| Public demo Blueprint (Render free tier) | Written, not deployed | `render.yaml` + `docs/DEMO_DEPLOY.md`. Needs the owner's Render account. |
| Deployment guide, runbooks, threat model, legal matrix | Written | docs/DEPLOYMENT.md, RUNBOOKS.md, THREAT_MODEL.md, LEGAL_MATRIX.md. The legal matrix needs a lawyer's review. |

## Phase 4d: documentation and business package

| Deliverable | Where |
|---|---|
| API reference | docs/API.md |
| Administrator and moderator guide | docs/ADMIN_GUIDE.md |
| Support, moderation and fraud SOPs | docs/business/SOPS.md |
| Store listing copy and screenshot requirements | docs/STORE_LISTING.md |
| Founder launch checklist | docs/FOUNDER_CHECKLIST.md |
| Business launch package (positioning, pricing, 90-day plan, supply, marketing, KPIs, costs) | Claude Doc linked from FOUNDER_CHECKLIST.md |
| Unit economics and break-even model (editable, formulas) | docs/business/unit-economics.xlsx |

## Phase 5: launch gaps closed (December 2026)

| Area | Status | Notes |
|---|---|---|
| Staff two-step verification (authenticator app, TOTP) | Tested | API tests (RFC 6238 vector, lock-out, login, refresh) + browser E2E. Secrets encrypted at rest. Required outside development; production refuses to switch it off. Recovery codes: see Phase 6. |
| CSRF protection on the web proxy | Tested | Origin / Sec-Fetch-Site check on every state-changing proxy and auth route (E2E sends a forged Origin and gets 403). |
| RERA number fields | Tested | Builder sale listings of homes and plots must give one; shown publicly as stated by the advertiser. Web wizard, mobile editor, property pages. |
| Free listing allowance and Agent Pro quota | Tested | 3 active listings free; Agent Pro raises to its quota. Enforced on submit and renew (402 with an upgrade link). |
| Notification channels: email, SMS, WhatsApp, push | Tested with simulated providers | Opt-in settings on web and mobile with consent records; queued deliveries with retries and back-off; admin templates and delivery log. Adapters: ZeptoMail, MSG91, WhatsApp Cloud API, Expo push. **None run against a live account.** Development sends are recorded as SIMULATED, never SENT. |
| Support tickets and grievances | Tested | Web, mobile and admin. Internal staff notes, deadlines, overdue filter, notification on reply. |
| Admin: cities/localities, plan prices and quotas, verification checks, CSV exports | Tested | Exports exclude phone numbers and addresses and are audit-logged. |
| Tamil and Hindi | Implemented (partial coverage) | Shared catalogue `packages/i18n`; language picker on web and mobile; `lang` attribute set; machine-translation notice shown. Covers navigation, home, search box, footer, account menus, calculators. Property data, category names and most dashboard pages are still English. **Needs native-speaker review.** |
| Mobile: saved searches, compare, support, notification settings, calculators, language, two-step login | Tested | Driven in the exported web build at phone size (`e2e/features.e2e.mjs`). Android and iOS bundles compile. |
| Calculators page (EMI, area units, rent affordability) | Tested | `/tools` on web, Calculators screen on mobile. |

## Phase 6: Development Pack v1.0, MVP gaps (25 December 2026)

The pack is in `docs/spec/`, its agents and skills in `.claude/`, and the module-by-module comparison in `docs/MODULE_STATUS.md`.

| Area | Status | Notes |
|---|---|---|
| Map search uses rounded locations only | Tested | **Privacy fix.** The map-area filter compared exact private coordinates, so a shrinking box could reveal an address. It now uses the same ~1 km grid the public sees. |
| Sign-out, blocking and role changes take effect at once | Tested | **Security fix.** Access tokens used to work until they expired (up to 30 minutes). Every signed-in request now checks its session. Everyone must sign in again after this release. |
| Two-step recovery codes | Tested | 8 single-use codes, stored hashed, renewable. Web and mobile sign-in accept them. |
| Signed-in devices | Tested | List, sign out one or all others. Web only. |
| Download my data | Tested | JSON copy of the person's own data; excludes other people's messages and staff notes. Web only. Lists document names, not the files. Legal review still needed for DPDP. |
| Last active admin is protected | Tested | Cannot be deleted, blocked or demoted, including when two admins act at once. |
| Near me, 2/5/10/25 km radius, map clusters, search this area | Tested | Web only. The browser rounds the person's location before sending it. Map tiles were blocked in the build sandbox, so check the map background on a normal connection. |
| Installable website (PWA) and offline page | Tested | Only a static offline page and the logo are cached. |
| Pack brand palette and fonts, phone navigation bar, light motion | Implemented | Web and mobile colours; fonts self-hosted, web only. Dark theme not built. |

## Phase 7: remaining MVP modules (25 December 2026)

| Area | Status | Notes |
|---|---|---|
| Photo order and cover photo | Tested | Web: arrows, drag and drop, "Cover" button. Mobile: arrows. A new order on a live listing needs no new review; new photos still do. |
| Photos added during review | Tested | A moderator who opened the listing earlier must look again before deciding. Photos of closed or expired listings can no longer be changed. |
| Owner verification requests | Tested | Property visit or document review, staff queue, more-information replies, cancel, notifications. Staff cannot check their own listing. Web only. |
| Checks lapse when the property changes | Tested | Changing the address, locality, PIN code, map position or type removes earlier visit and document checks. |
| Property types managed by admins | Tested | Extra questions (text, number, yes/no, list), amenities, show or hide, conflict check when two admins edit, audit log. The migration keeps every listing's type. |
| Property details need review on live listings | Tested | Changing details such as area or extra answers on a live listing now goes back to review; before, it did not. |
| Blank lines in `.env` | Tested | **Fix.** The sample `.env` had a blank `STAFF_MFA_REQUIRED`, which stopped the API from starting. Blank now means the default. |

## Not started yet

CAPTCHA before OTP; push receipt checking (Expo receipts) and email bounce handling; full Tamil/Hindi coverage and review; Twilio adapter; native Android/iOS builds (need Expo/EAS and Apple accounts).

## Known limitations

- Web session tokens live in httpOnly cookies via a Next.js proxy route; CSRF is covered by Origin / Sec-Fetch-Site checks plus SameSite=Lax. The proxy shares one token refresh between parallel requests in memory, so several web instances need sticky sessions or a shared store.
- Search uses PostgreSQL `ILIKE`; fine for a city launch, will need full-text or a search index at scale.
- Rate limits: OTP requests are capped per phone (5 per 10 minutes) and per IP (10 per 10 minutes, in memory). Behind several API instances the IP limit needs a shared store such as Redis.
- Nothing has been load-tested or security-audited. This is **not production-ready**.
