# 14 — Buyer dashboard
Phase: MVP | Status: PROPOSED
## Actors and purpose
Registered buyer,Property investor. Enable buyer dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Open overview"]
  S1["inspect saved search"]
  S2["follow enquiry"]
  S3["book visit"]
  S4["adjust notifications"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> S4
  S4 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Open overview.
2. inspect saved search.
3. follow enquiry.
4. book visit.
5. adjust notifications.
## Data and APIs
Entities: saved_searches,saved_properties,leads,appointments.
Endpoints: GET /profiles/me/buyer-dashboard. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Buyer overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **alerts**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **visits**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Own metrics reconcile.
- [ ] no invented recommendations.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Only own activity; no private seller data.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
