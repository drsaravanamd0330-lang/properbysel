# 07 — Advanced search
Phase: MVP | Status: PROPOSED
## Actors and purpose
Guest,Registered buyer. Enable advanced search without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Choose buy/rent/lease"]
  S1["set location and filters"]
  S2["sort"]
  S3["paginate"]
  S4["open detail"]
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
1. Choose buy/rent/lease.
2. set location and filters.
3. sort.
4. paginate.
5. open detail.
## Data and APIs
Entities: properties,property_prices,property_locations,saved_searches.
Endpoints: GET /search;POST /search/saved. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Search results**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **filters drawer**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **saved searches**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] URL restores filters.
- [ ] price range and pagination deterministic.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Public results exclude private/expired listings.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
