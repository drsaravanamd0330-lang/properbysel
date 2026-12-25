# 16 — Tenant dashboard
Phase: III | Status: PROPOSED
## Actors and purpose
Tenant. Enable tenant dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Browse rentals"]
  S1["save"]
  S2["enquire"]
  S3["book visit"]
  S4["track response"]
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
1. Browse rentals.
2. save.
3. enquire.
4. book visit.
5. track response.
## Data and APIs
Entities: saved_properties,leads,appointments.
Endpoints: GET /profiles/me/tenant-dashboard. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Tenant overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **rentals**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **enquiries**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Rental context maintained.
- [ ] appointments show time zone.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Access own enquiries only; no deposit custody.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
