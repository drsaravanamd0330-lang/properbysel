# Screen inventory and responsive layouts

## Shared layout
Desktop ≥1200: sticky 72px header, max-width 1440; public search results 280px filter sidebar, responsive card grid or 50/50 list/map; dashboard 248px collapsible sidebar and 12-column grid. Tablet 768–1199: 2-column cards, drawer filters and compact header. Mobile 360–767: single column, 56px header, 5-item bottom navigation (Home/Search/Saved/Post/Profile), full-screen filter sheet and gallery; no horizontal page overflow. Touch targets ≥44px; visible focus; landmarks, accessible names and real labels. Use text wrapping for Tamil and Hindi.
## Public homepage
Hero: architectural photography with dark overlay; headline "Find Your Perfect Property"; tabs Buy/Rent/Sell/Lease/Land/Commercial/New Projects; location autocomplete, budget, type and search. Sell opens posting wizard. Below: category icon tiles, featured/recent listings (clearly label paid), city/locality tiles, map preview, calculators, post CTA, guides and footer. No invented statistics. Prefer licensed property photographs and actual user uploaded media.
## Listing card
4:3 image, save toggle, transaction and scoped badge, INR price (rent /month), area and basis, city/locality, beds only for residential, enquiry link. Image alt text, no precise address by default. Skeleton matches card size.
## Detail
Gallery and sticky contact panel on desktop; mobile swipe gallery with accessible next/previous buttons and bottom enquiry CTA. Summary then facts, amenities, price, approximate map, verification scope, comparable listings and report link.
## Posting wizard
Fourteen milestones: transaction, category, location, dimensions, price, amenities, description, media, ownership/regulatory, supporting docs, preferences, preview, submit, moderation decision. Desktop step rail; mobile step counter and back/next. Server validation, autosave, progress, consent, error summary, resume draft and review status.
## Dashboards
Role-switch only if authorized; KPIs from real scoped data, period selector, status filters, reusable tables, detail drawer, primary action. Buyer/tenant: favorites and enquiries; owner/landlord: listing status and leads; agent/agency: team and CRM; builder: unit inventory; verifier: restricted queue; finance: reconciliation; support: tickets; content: editorial; admin: settings and moderation. No fabricated KPIs.
## Component state contract
Default/hover/focus/disabled/loading, empty with CTA, validation error inline and summary, 403/404, offline retry, success toast with screen-reader announcements. Destructive actions require confirmation. Reduced-motion falls back to instant transitions.
## Navigation and icons
Home House; Buy KeyRound; Rent CalendarDays; Sell Tag; Land Map; Commercial Building2; Projects Building; Explore MapPinned; Services BriefcaseBusiness; Resources BookOpen; Post CirclePlus; Saved Heart; Dashboard LayoutDashboard; Leads UsersRound; Messages MessageSquare; Visits CalendarDays; Documents FolderLock; Review ShieldCheck; Payments CreditCard; Reports ChartNoAxesCombined; Settings Settings; Support Headset. Verify exports in installed Lucide version. 
## Screen-by-screen requirements
### 01 Public website
- Screens: Home, city landing, category, about, contact, FAQ.
- Primary task: Choose transaction; select city; open category; view published listing.
- Actors: Guest,Content manager.
- Data: content_pages,properties.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Navigation and deep links work; unpublished listings never appear.
- Permission/privacy: Published-only projection and SEO index rules.

### 02 Registration and authentication
- Screens: Login, registration, OTP, password reset, MFA.
- Primary task: Register; verify email or OTP; sign in; recover password; revoke session.
- Actors: Guest,Registered buyer,Administrator.
- Data: users,auth_sessions,consent_records.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Expired OTP rejected; session revocation effective; admin MFA.
- Permission/privacy: Hash passwords; throttle OTP; generic auth errors.

### 03 Profile management
- Screens: Profile, preferences, security, privacy.
- Primary task: Open profile; edit preferences; save; review security; request deletion.
- Actors: Registered buyer,Property owner.
- Data: user_profiles,notification_preferences,privacy_requests.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Only own profile editable; contact visibility defaults private.
- Permission/privacy: No raw identity docs in profile response.

### 04 Role and permission management
- Screens: Role list, permission editor, audit.
- Primary task: Create role; select grants; review scope; approve; audit changes.
- Actors: Administrator,Super administrator.
- Data: roles,permissions,user_roles,role_permissions,audit_logs.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Unauthorized grants denied; last super admin protected.
- Permission/privacy: No self-escalation; organization and ownership checks.

### 05 Property posting
- Screens: My listings, 14-step wizard, preview, review.
- Primary task: Choose transaction; enter category and location; details and price; upload media; preview; submit; moderator review; publish or correct.
- Actors: Property owner,Property seller,Landlord,Real estate agent.
- Data: properties,property_attributes,property_prices,property_status_history.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Draft survives reload; missing required fields blocked; unapproved listing private.
- Permission/privacy: Owner or authorized org only; moderation separation.

### 06 Property classification
- Screens: Category tree, attribute editor, amenity list.
- Primary task: Create category; define typed fields; configure amenities; publish schema; preserve old listing versions.
- Actors: Administrator,Content manager.
- Data: property_categories,property_subcategories,amenities,property_attributes.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Land hides bedroom fields; migration keeps prior listings valid.
- Permission/privacy: Admin-only taxonomy mutations.

### 07 Advanced search
- Screens: Search results, filters drawer, saved searches.
- Primary task: Choose buy/rent/lease; set location and filters; sort; paginate; open detail.
- Actors: Guest,Registered buyer.
- Data: properties,property_prices,property_locations,saved_searches.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: URL restores filters; price range and pagination deterministic.
- Permission/privacy: Public results exclude private/expired listings.

### 08 Interactive map
- Screens: Map/list split, radius control, marker detail.
- Primary task: Select viewport; query bounds; cluster markers; open marker; change radius.
- Actors: Guest,Registered buyer.
- Data: property_locations,properties.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Bounds query returns correct results; list sync; location permission optional.
- Permission/privacy: Coarse location for private homes; provider attribution.

### 09 Property detail
- Screens: Detail, gallery, enquiry dialog, share.
- Primary task: Open listing; browse gallery; inspect attributes; save; contact.
- Actors: Guest,Registered buyer.
- Data: properties,property_images,property_prices,property_verifications.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Price and area basis shown; unavailable listing explained; enquiry validates.
- Permission/privacy: Public fields whitelist; no private documents.

### 10 Media management
- Screens: Upload tray, gallery manager, moderation.
- Primary task: Request upload; validate type and size; scan; generate thumbnail; attach; reorder; remove.
- Actors: Property owner,Real estate agent,Administrator.
- Data: property_images,property_videos,property_floorplans.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Invalid files refused; pending files hidden; EXIF removed from public images.
- Permission/privacy: Signed upload; malware scanning; private originals.

### 11 Virtual tours
- Screens: Tour viewer, floor plan, upload editor.
- Primary task: Upload panorama or plan; validate rights; process; preview; publish; navigate tour.
- Actors: Property owner,Guest.
- Data: property_videos,property_floorplans.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Keyboard exit and static fallback; tour lazy loaded.
- Permission/privacy: No unrestricted external embeds; rights confirmation.

### 12 Saved properties
- Screens: Wishlist, collection filter.
- Primary task: Save listing; organize favorites; remove; sync; revisit.
- Actors: Registered buyer,Tenant,Property investor.
- Data: saved_properties.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Duplicate save idempotent; user isolation; removed listing labeled.
- Permission/privacy: Personal lists private.

### 13 Property comparison
- Screens: Compare tray, comparison table.
- Primary task: Select up to four listings; normalize comparable fields; highlight differences; remove.
- Actors: Registered buyer,Guest.
- Data: property_comparisons,properties.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Fifth item rejected; unknown values shown as unknown; incompatible area basis labeled.
- Permission/privacy: Public listing fields only; private comparison ownership.

### 14 Buyer dashboard
- Screens: Buyer overview, alerts, visits.
- Primary task: Open overview; inspect saved search; follow enquiry; book visit; adjust notifications.
- Actors: Registered buyer,Property investor.
- Data: saved_searches,saved_properties,leads,appointments.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Own metrics reconcile; no invented recommendations.
- Permission/privacy: Only own activity; no private seller data.

### 15 Seller dashboard
- Screens: Seller overview, listing table, lead panel.
- Primary task: View listings; check moderation; respond to leads; renew; mark sold.
- Actors: Property seller,Property owner.
- Data: properties,leads,promotions.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Counts match status; closed listing hidden from search.
- Permission/privacy: Owner/organization boundary; promotion cannot bypass approval.

### 16 Tenant dashboard
- Screens: Tenant overview, rentals, enquiries.
- Primary task: Browse rentals; save; enquire; book visit; track response.
- Actors: Tenant.
- Data: saved_properties,leads,appointments.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Rental context maintained; appointments show time zone.
- Permission/privacy: Access own enquiries only; no deposit custody.

### 17 Landlord dashboard
- Screens: Landlord overview, occupancy, rental leads.
- Primary task: Manage rental listings; view enquiries; schedule visits; mark occupied.
- Actors: Landlord,Property manager.
- Data: properties,leads,appointments,leases.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Occupied listing unavailable; lease details visible only to authorized parties.
- Permission/privacy: Lease/rent management deferred; minimize tenant data.

### 18 Agent and broker dashboard
- Screens: Agent overview, inventory, team, CRM.
- Primary task: Manage organization listings; assign lead; update stage; inspect limits.
- Actors: Real estate agent,Broker,Agency manager.
- Data: organisations,organisation_members,properties,leads,subscriptions.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Entitlements enforced; other agencies inaccessible.
- Permission/privacy: Assignment scoped to organization; contact consent.

### 19 Builder and developer dashboard
- Screens: Builder dashboard, project wizard, inventory.
- Primary task: Create project; record unit inventory; review regulatory fields; publish; inspect leads.
- Actors: Builder,Project developer.
- Data: projects,project_units,leads.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Unit totals reconcile; RERA status not inferred.
- Permission/privacy: Org boundaries; moderation before visibility.

### 20 New project management
- Screens: Project directory, detail, tower/unit grid.
- Primary task: Create project; add buildings and unit types; set availability; submit; review.
- Actors: Builder,Project developer,Administrator.
- Data: projects,project_buildings,project_units.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Units cannot belong to wrong project; public availability reflects updates.
- Permission/privacy: Do not expose buyer/reservation details.

### 21 Lead and enquiry management
- Screens: Lead list, kanban, detail, activity.
- Primary task: Create enquiry; deduplicate; route; contact; record follow-up; close.
- Actors: Registered buyer,Property owner,Real estate agent,Agency manager.
- Data: leads,lead_activities.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Only participants or assigned agent see lead; stages validated.
- Permission/privacy: Rate limit; no unsolicited contact; audit exports.

### 22 Real-time messaging
- Screens: Inbox, thread, report modal.
- Primary task: Open authorized conversation; send; receive; report or block; close.
- Actors: Registered buyer,Property owner,Customer support executive.
- Data: conversations,messages,reports.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Unauthorized websocket and attachment requests denied; block enforced.
- Permission/privacy: Participant checks per message; moderation access logged.

### 23 Property visit scheduling
- Screens: Calendar, booking dialog, appointments.
- Primary task: Select availability; request slot; confirm; reschedule; cancel.
- Actors: Registered buyer,Property owner,Real estate agent.
- Data: appointments,notifications.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Concurrent booking collision prevented; timezone explicit.
- Permission/privacy: Address revealed only after consent; reminders opt-in.

### 24 Property verification
- Screens: Verification wizard, queue, evidence review.
- Primary task: Submit evidence; queue review; inspect; record scope; request correction; approve or decline.
- Actors: Property verification officer,Property owner,Administrator.
- Data: property_verifications,verification_events,property_documents.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Badge names exact verification scope; reasons/audit retained.
- Permission/privacy: No title guarantee; reviewer access restricted.

### 25 Property documents
- Screens: Document vault, access requests, document viewer.
- Primary task: Upload privately; scan; request access; approve scoped access; revoke or delete.
- Actors: Property owner,Property verification officer,Legal service provider.
- Data: property_documents,audit_logs.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Unauthorized download 403/404; short-lived link expires.
- Permission/privacy: No public bucket or permanent links; retention review.

### 26 Property valuation
- Screens: Valuation form, result range, comparison evidence.
- Primary task: Enter attributes; retrieve comparable observations; calculate range; show limitations.
- Actors: Property investor,Registered buyer.
- Data: properties,property_prices,valuations.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: No estimate without adequate data; source and date shown.
- Permission/privacy: No certified valuation claim; avoid personal data.

### 27 Home loan calculator
- Screens: EMI calculator, amortization table.
- Primary task: Input price/down payment/rate/tenure; calculate EMI; show amortization; revise.
- Actors: Guest,Registered buyer.
- Data: calculator_inputs (ephemeral).
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Zero-rate handled; invalid inputs rejected; rounding explained.
- Permission/privacy: No lender offer or approval guarantee.

### 28 Rental yield calculator
- Screens: Yield calculator, scenarios.
- Primary task: Enter purchase cost and rental income; set expenses/vacancy; compute scenarios.
- Actors: Property investor,Guest.
- Data: calculator_inputs (ephemeral).
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Zero investment rejected; gross/net formulas disclosed.
- Permission/privacy: No investment guarantee; explicit assumptions.

### 29 AI property assistant
- Screens: Assistant drawer, search chips, description review.
- Primary task: Parse query; validate filters; retrieve published listings; explain match; review draft description.
- Actors: Registered buyer,Property owner.
- Data: ai_runs,saved_searches,properties.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: No invented listings; rejects unsafe tool actions; human approves text.
- Permission/privacy: Minimize PII; prompt injection defense; limits.

### 30 AI fraud detection
- Screens: Flag queue, duplicate comparison, resolution.
- Primary task: Check duplicates and anomalies; create flag; human review; resolve; appeal.
- Actors: Property verification officer,Administrator.
- Data: moderation_flags,verification_events.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: No automatic fraud label; reasons and false positives recorded.
- Permission/privacy: Restricted access; no data sent to AI without authority.

### 31 Subscription management
- Screens: Plan cards, subscription, renewal.
- Primary task: Compare plans; select; initiate payment; activate on verified event; renew/cancel.
- Actors: Real estate agent,Builder,Property owner,Finance and billing officer.
- Data: subscription_plans,subscriptions,payments.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Entitlements derived server-side; expiry enforced.
- Permission/privacy: No activation on browser callback alone.

### 32 Payments and billing
- Screens: Checkout, payment history, invoice, reconciliation.
- Primary task: Create order; provider checkout; validate webhook; reconcile; invoice; refund if approved.
- Actors: Finance and billing officer,Registered buyer.
- Data: payments,invoices,refunds.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Duplicate webhook idempotent; amount/currency reconciled; failed checkout recoverable.
- Permission/privacy: No card storage; finance approval; exact minor units.

### 33 Featured advertising
- Screens: Promotion editor, campaign dashboard.
- Primary task: Select promotion; check listing approved; pay; schedule; label placement; expire.
- Actors: Property owner,Content manager,Finance and billing officer.
- Data: promotions,payments.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Expired promotions removed; sponsored label always present.
- Permission/privacy: No bypass of listing review; no fake impressions.

### 34 Notifications
- Screens: Notification center, preferences.
- Primary task: Set permissions and preferences; generate event; queue; send; retry; opt out.
- Actors: Registered buyer,Administrator.
- Data: notifications,notification_preferences.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Opt-out honored; deduped messages; retry capped.
- Permission/privacy: Consent and verified channels; no unsolicited outreach.

### 35 Reviews and reputation
- Screens: Review list, review form, moderation.
- Primary task: Submit review; check eligibility; moderate; publish; report; respond.
- Actors: Registered buyer,Customer support executive,Administrator.
- Data: reviews,reports.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: No fabricated reviews; abusive review can be reported.
- Permission/privacy: Avoid private details; transparent moderation.

### 36 Content management
- Screens: Page editor, article list, preview.
- Primary task: Draft page; preview; review; publish; revise; archive.
- Actors: Content manager,Administrator.
- Data: content_pages,articles.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Draft not indexed; version history; safe rich text.
- Permission/privacy: Sanitize HTML; publication approval.

### 37 Property services
- Screens: Service directory, profile, request.
- Primary task: Find service; inspect verified scope; request quote; connect; report.
- Actors: Legal service provider,Registered buyer,Administrator.
- Data: service_providers,service_requests.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: No endorsement claims; quote consent recorded.
- Permission/privacy: Credential review; no unauthorized legal/financial advice.

### 38 Analytics and reporting
- Screens: Analytics overview, report builder.
- Primary task: Choose scope/date; aggregate events; filter; export authorized report.
- Actors: Agency manager,Builder,Administrator,Finance and billing officer.
- Data: analytics_events,leads,payments.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Totals reconcile; no cross-org data; empty range displayed.
- Permission/privacy: Minimize PII; audit exports.

### 39 Super admin control
- Screens: Admin dashboard, settings, moderation queue.
- Primary task: Review queues; manage users; configure settings; audit actions; review system health.
- Actors: Super administrator,Administrator.
- Data: users,system_settings,audit_logs,reports.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: MFA required; sensitive mutations audited; fail closed.
- Permission/privacy: No unrestricted impersonation; break-glass approval.

### 40 Security audit and support
- Screens: Help center, ticket queue, incident dashboard.
- Primary task: Report issue; triage; assign; resolve; review incident; process privacy requests.
- Actors: Customer support executive,Administrator,Super administrator.
- Data: support_tickets,audit_logs,privacy_requests,reports.
- Desktop: table or contextual work panel for management, grid/list for discovery. Mobile: cards, stacked field groups, drawer actions; preserve a visible back path.
- Required behavior: Tickets isolated; critical alerts escalate; deletion workflow tracked.
- Permission/privacy: Redact sensitive data; incident and restore runbook.
