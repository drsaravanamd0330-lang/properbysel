# 15 — Seller dashboard
Phase: MVP | Status: PROPOSED
## Actors and purpose
Property seller,Property owner. Enable seller dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["View listings"]
  S1["check moderation"]
  S2["respond to leads"]
  S3["renew"]
  S4["mark sold"]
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
1. View listings.
2. check moderation.
3. respond to leads.
4. renew.
5. mark sold.
## Data and APIs
Entities: properties,leads,promotions.
Endpoints: GET /profiles/me/seller-dashboard;POST /properties/{id}/close. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Seller overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **listing table**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **lead panel**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Counts match status.
- [ ] closed listing hidden from search.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Owner/organization boundary; promotion cannot bypass approval.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
