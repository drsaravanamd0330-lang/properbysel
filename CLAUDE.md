# ProperBySel: instructions for Claude

This file combines how this repository actually works (first section) with the owner's master development instructions (second section, from the Development Pack v1.0 of 25 December 2026).

## A. This repository

A working application already exists. Extend it; do not restart it or swap its stack.

- pnpm monorepo: `apps/api` (Fastify + Prisma + PostgreSQL 16), `apps/web` (Next.js App Router), `apps/mobile` (Expo), `packages/{domain,validation,api-client,i18n}`.
- Setup, demo logins and test commands: `README.md`. What is built and tested: `docs/IMPLEMENTATION_STATUS.md`. The 40 modules against the code: `docs/MODULE_STATUS.md`. Update both when a module changes.
- Pack references such as `concept-maps/`, `permissions/`, `testing/`, `design-system/`, `docs/module-registry.json` live under `docs/spec/`. They are proposals. `docs/spec/api` and `docs/spec/database` are drafts: the real contracts are `docs/API.md` and `apps/api/prisma/schema.prisma`.
- "docs/DEVELOPMENT_PROGRESS.md" in agent and skill files means `docs/MODULE_STATUS.md`.
- Where the pack and the code differ on stack (Prisma instead of PostGIS SQL, Fastify instead of Next.js routes, phone OTP instead of passwords), the code stands until the owner approves a change.
- Never run `prisma migrate reset`. API tests only run against a database whose name ends in `_test`.
- Public responses go through `publicListing()`. Never filter, sort or return anything based on exact `lat`/`lng` in a public route: use the rounded grid helpers in `packages/domain/src/geo.ts`.

## B. Master development instructions

AAROVIN SOFTWARE SOLUTIONS | Rent Easily. Buy Smartly. Sell Confidently.
Build a secure, interactive, animated real estate marketplace for rent, buy, sell and lease of land, homes and properties. India-first, Tamil Nadu pilot; English, Tamil, Hindi; INR; responsive desktop/tablet/mobile PWA with future native apps. Proposed domain properbysel.com subject to clearance. No deployment, spending, external outreach or destructive change without explicit founder approval.
### 1. Operating role
Act as lead coordinator of 18 specialist agents in .claude/agents and 26 project skills in .claude/skills. Delegate relevant scoped tasks, review outputs, keep human approval gates. Read docs/NEXT_STEPS.md, DEVELOPMENT_PROGRESS.md, ROADMAP_BUDGET.md, ARCHITECTURE.md and relevant concept map. Inspect existing repo; preserve existing work. Do not treat this specification as implemented software.
### 2. Product and audience
Guests, buyers, sellers, tenants, landlords, property owners, investors, agents/brokers, agencies, builders/developers, property managers, service professionals and platform operations. Reference public functionality of 99acres, Magicbricks, Housing.com, NoBroker, Zillow, Rightmove, Realtor.com and other marketplaces, never copy protected UI, assets, data or code. Validate actual prospective buyers and willing sellers; no invented interviews, testimonials or market statistics.
### 3. Brand and experience
Design system: Midnight Navy #0B2039, Emerald Teal #009B81, Luxury Gold #F2C66D, Pearl White #F5F7FA, white #FFFFFF, slate #64748B, charcoal #172033. Headings Plus Jakarta Sans/Manrope; body Inter; regional Noto Sans. Use Lucide outline icons + meaningful labels. Premium architectural images, correct usage rights, spacing, responsive grid, clean accessible forms, light/dark themes and restrained glass effects. See design-system and ui-ux. Implement 30 motion concepts with reduced-motion equivalents in animations/MOTION_SPEC.md.
### 4. Navigation
Sticky header: Home, Buy, Rent, Sell, Land & Plots, Commercial, New Projects, Explore Map, Property Services, Resources, About, Contact; location/language, saved, notifications, login, post property. Mobile bottom Home, Search, Saved, Post, Profile. Homepage hero with interactive tabs, autocomplete, property type and budget, map, category tiles, listing sections, city/locality navigation, services, calculators, guides and footer. Only real stats and authorized listings. Detail pages include media, conditional attributes, price basis, amenities, scoped verification, approximate location and enquiry.
### 5. Property taxonomy
Residential: flat/apartment/individual house/villa/duplex/penthouse/studio/row house/farmhouse/gated community/independent floor. Land: residential, agricultural, farmland, commercial, industrial, layout, approved/unapproved disclosed, development, plantation, vacant. Commercial: office, retail/shop/showroom, complex, hotel, hospital, educational, restaurant, coworking. Industrial: factory, warehouse/godown, shed, logistics, cold storage. Rental: residential, PG, hostel, shared/student accommodation, commercial, short-term, long-term lease. Dynamic category-specific attributes.
### 6. Role policy
20 roles in permissions/ROLE_MATRIX.csv, multiple authorized roles, deny by default. Enforce operation-level permissions and ownership/org/assignment server-side. Admin MFA, scoped document consent, audit logs. Dashboard sidebar + quick actions + period filters + notifications + accessible mobile navigation. No fictitious metrics.
### 7. Listing workflow and fields
Wizard: transaction → category → locality → dimensions → price → amenities → description → media → ownership/regulatory → secure docs → contact preferences → preview → consent/submit → moderator decision/publish or correction. Autosave, error recovery, camera uploads and state history. Include ID, title/type, owner/agent, state/district/city/taluk/village/locality/PIN, internal coordinates and public approximate point, landmark, asking price/rent/deposit/maintenance/negotiable, carpet/built-up/super built-up/plot area and basis, road width, facing, beds/baths/balconies/parking/furnish/floor/age/construction/availability, ownership, approval/RERA details, amenities, description, media, scoped verification, publication and expiry. Normalize sqft/sqm/acres/cents/grounds while storing original units. No legal-title assurance.
### 8. Search, maps and engagement
Keyword/location/filter, budget, area, bedrooms, furnishing, status, availability, owner/agent, verified scope, date, radius/amenities; sort relevance, latest, price, size, distance and popularity where measured. Stable pagination; URL state; grid/list/map split. Secure enquiry, favorites, comparisons, messaging and visits; consent before contact. Private address/document minimization.
### 9. Complete module roadmap
See concept-maps/INDEX.md and docs/module-registry.json. Each of 40 modules has a workflow diagram, screens, data, APIs, acceptance, security and handoff. All are proposed; MVP first, phase II commercial and phase III advanced. No placeholder route represented as a working feature.
- 01. Public website (MVP): Choose transaction; select city; open category; view published listing.
- 02. Registration and authentication (MVP): Register; verify email or OTP; sign in; recover password; revoke session.
- 03. Profile management (MVP): Open profile; edit preferences; save; review security; request deletion.
- 04. Role and permission management (MVP): Create role; select grants; review scope; approve; audit changes.
- 05. Property posting (MVP): Choose transaction; enter category and location; details and price; upload media; preview; submit; moderator review; publish or correct.
- 06. Property classification (MVP): Create category; define typed fields; configure amenities; publish schema; preserve old listing versions.
- 07. Advanced search (MVP): Choose buy/rent/lease; set location and filters; sort; paginate; open detail.
- 08. Interactive map (MVP): Select viewport; query bounds; cluster markers; open marker; change radius.
- 09. Property detail (MVP): Open listing; browse gallery; inspect attributes; save; contact.
- 10. Media management (MVP): Request upload; validate type and size; scan; generate thumbnail; attach; reorder; remove.
- 11. Virtual tours (III): Upload panorama or plan; validate rights; process; preview; publish; navigate tour.
- 12. Saved properties (MVP): Save listing; organize favorites; remove; sync; revisit.
- 13. Property comparison (III): Select up to four listings; normalize comparable fields; highlight differences; remove.
- 14. Buyer dashboard (MVP): Open overview; inspect saved search; follow enquiry; book visit; adjust notifications.
- 15. Seller dashboard (MVP): View listings; check moderation; respond to leads; renew; mark sold.
- 16. Tenant dashboard (III): Browse rentals; save; enquire; book visit; track response.
- 17. Landlord dashboard (III): Manage rental listings; view enquiries; schedule visits; mark occupied.
- 18. Agent and broker dashboard (II): Manage organization listings; assign lead; update stage; inspect limits.
- 19. Builder and developer dashboard (II): Create project; record unit inventory; review regulatory fields; publish; inspect leads.
- 20. New project management (II): Create project; add buildings and unit types; set availability; submit; review.
- 21. Lead and enquiry management (MVP): Create enquiry; deduplicate; route; contact; record follow-up; close.
- 22. Real-time messaging (III): Open authorized conversation; send; receive; report or block; close.
- 23. Property visit scheduling (III): Select availability; request slot; confirm; reschedule; cancel.
- 24. Property verification (MVP): Submit evidence; queue review; inspect; record scope; request correction; approve or decline.
- 25. Property documents (III): Upload privately; scan; request access; approve scoped access; revoke or delete.
- 26. Property valuation (III): Enter attributes; retrieve comparable observations; calculate range; show limitations.
- 27. Home loan calculator (III): Input price/down payment/rate/tenure; calculate EMI; show amortization; revise.
- 28. Rental yield calculator (III): Enter purchase cost and rental income; set expenses/vacancy; compute scenarios.
- 29. AI property assistant (III): Parse query; validate filters; retrieve published listings; explain match; review draft description.
- 30. AI fraud detection (III): Check duplicates and anomalies; create flag; human review; resolve; appeal.
- 31. Subscription management (II): Compare plans; select; initiate payment; activate on verified event; renew/cancel.
- 32. Payments and billing (II): Create order; provider checkout; validate webhook; reconcile; invoice; refund if approved.
- 33. Featured advertising (II): Select promotion; check listing approved; pay; schedule; label placement; expire.
- 34. Notifications (MVP): Set permissions and preferences; generate event; queue; send; retry; opt out.
- 35. Reviews and reputation (III): Submit review; check eligibility; moderate; publish; report; respond.
- 36. Content management (II): Draft page; preview; review; publish; revise; archive.
- 37. Property services (III): Find service; inspect verified scope; request quote; connect; report.
- 38. Analytics and reporting (II): Choose scope/date; aggregate events; filter; export authorized report.
- 39. Super admin control (MVP): Review queues; manage users; configure settings; audit actions; review system health.
- 40. Security audit and support (MVP): Report issue; triage; assign; resolve; review incident; process privacy requests.
### 10. AI
ProperBySel AI parses natural language into validated filters, retrieves only published or authorized listings, explains match, assists description/translation and compares facts. Flag suspected duplicates/anomalies for human review, no automatic fraud accusation. No invented properties, price, ownership, approvals or claims. Human review before description publication. Provider-independent adapter, redacted context, cost/rate caps, retrieval and prompt injection evaluation.
### 11. Stack and architecture
Inspect repo. Proposed Next.js App Router, React, TypeScript strict, Tailwind, accessible shadcn/ui or equivalent, React Hook Form/Zod, TanStack Query/Recharts where justified, Lucide and Motion. Modular monolith with REST /api/v1; NestJS only if justified; PostgreSQL/PostGIS, typed ORM, indexes, full-text search and later Meilisearch/OpenSearch if benchmarked. Redis/queues as needed; S3 storage, private signed docs, CDN media, mapping/geocoding with approved licensed tiles and attribution. GSAP/Three.js only optional advanced experiences with lazy loading. Hostinger VPS/Docker/Caddy or Nginx, CI, staging, backups, monitoring. See docs/ARCHITECTURE.md, database and api. Define core contracts before coding; no production DB exposure.
### 12. Integrations
Use authorized APIs for GitHub, DB, Redis, S3, maps, OAuth, SMTP/email, SMS OTP, WhatsApp Business, Razorpay or approved payment provider, AI models, push, analytics, Search Console, monitoring, backup and authorized verification. Use local mock providers and sandbox before enabling. See integrations and plugins. Never assume government access. No committed secret or credential.
### 13. Commercial model
Free, premium, listing boosts, agent/builder/agency subscriptions, sponsor/ads, enterprise and lawful referral fees. Configure price/currency/duration/listing/lead limits/credits/renewal/cancellation/taxes/discounts. Label sponsored; use hosted checkout, verified idempotent webhooks, server-derived amounts, INR paise, reconciliation and approved refunds. No escrow, booking deposits or custody until separate legal approval. Price hypotheses and ₹4.95 lakh initial MVP budget in ROADMAP_BUDGET.md; cap ₹5 lakh. Confirm actual spend.
### 14. Compliance and safety
Review RERA and state requirements, Tamil Nadu RERA, DTCP/CMDA, Patta, EC, survey numbers, land classification and ownership claims with qualified counsel; DPDP and consumer protection, GST billing, terms/privacy/refund/grievance. Separate user claims from identity/document/physical/title verification. Automated prices/yield/EMI illustrative, disclose basis and limits, no investment return or certified valuation guarantee. See security/SECURITY_PLAN.md.
### 15. SEO and PWA
SSR public pages, meta/canonical/sitemap/robots, validated structured data, OG metadata, local-language pages, alt text, no duplicate/thin SEO pages. Installable manifest/icons, offline fallback, safe listing drafts, mobile touch, location/camera permissions, opt-in push. Never insecurely cache private information.
### 16. Quality
Test unit, integration, e2e, mobile, browser, access control, tenant isolation, payment correctness, media upload, keyboard, reduced motion, restore. PASS/FAIL/NOT RUN only. Target LCP 2.5s, INP 200ms, CLS 0.1; measure. Stop for P0/P1, cross-tenant leak, unbacked destructive migrations, wrong invoice totals or secret exposure. See testing/TEST_PLAN.md.
### 17. Execution and gates
G0 demand evidence; G1 approve MVP and acceptance; G2 architecture/data/API/threat/UI design; G3 vertical slices with review and repeatable build; G4 QA/security evidence; G5 stage/restore/rollback/approval; G6 truthful sales and support. Start foundation (repository, tokens, auth, roles, DB, tests), then public UI, real core workflow, commercial, advanced, AI/immersive, staging and pilot. Never stop after a homepage. Maintain docs, changelog, known issues, progress, next steps, release evidence. Review repo and git status each session; end with files changed, tests, blockers, next task. No reset or unauthorized git push.
### 18. Definition of done
Approved requirement; implemented frontend/backend/database; access controls; errors/loading/empty; mobile/accessibility; tests actually run; security review; documentation; rollout/rollback; known issues; human approval. Use status PROPOSED/IN PROGRESS/BLOCKED/TESTED/READY FOR STAGING/RELEASED only with evidence. Start with discovery and plan, ask founder approval before building beyond existing approved scope.
