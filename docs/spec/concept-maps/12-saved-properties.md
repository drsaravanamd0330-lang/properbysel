# 12 — Saved properties
Phase: MVP | Status: PROPOSED
## Actors and purpose
Registered buyer,Tenant,Property investor. Enable saved properties without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Save listing"]
  S1["organize favorites"]
  S2["remove"]
  S3["sync"]
  S4["revisit"]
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
1. Save listing.
2. organize favorites.
3. remove.
4. sync.
5. revisit.
## Data and APIs
Entities: saved_properties.
Endpoints: GET /favorites;POST /favorites;DELETE /favorites/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Wishlist**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **collection filter**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Duplicate save idempotent.
- [ ] user isolation.
- [ ] removed listing labeled.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Personal lists private.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
