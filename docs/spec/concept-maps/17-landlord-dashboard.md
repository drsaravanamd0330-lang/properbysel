# 17 — Landlord dashboard
Phase: III | Status: PROPOSED
## Actors and purpose
Landlord,Property manager. Enable landlord dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Manage rental listings"]
  S1["view enquiries"]
  S2["schedule visits"]
  S3["mark occupied"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Manage rental listings.
2. view enquiries.
3. schedule visits.
4. mark occupied.
## Data and APIs
Entities: properties,leads,appointments,leases.
Endpoints: GET /profiles/me/landlord-dashboard;PATCH /properties/{id}/occupancy. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Landlord overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **occupancy**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **rental leads**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Occupied listing unavailable.
- [ ] lease details visible only to authorized parties.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Lease/rent management deferred; minimize tenant data.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
