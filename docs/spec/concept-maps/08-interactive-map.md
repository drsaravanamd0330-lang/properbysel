# 08 — Interactive map
Phase: MVP | Status: PROPOSED
## Actors and purpose
Guest,Registered buyer. Enable interactive map without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Select viewport"]
  S1["query bounds"]
  S2["cluster markers"]
  S3["open marker"]
  S4["change radius"]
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
1. Select viewport.
2. query bounds.
3. cluster markers.
4. open marker.
5. change radius.
## Data and APIs
Entities: property_locations,properties.
Endpoints: GET /maps/listings;GET /maps/nearby. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Map/list split**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **radius control**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **marker detail**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Bounds query returns correct results.
- [ ] list sync.
- [ ] location permission optional.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Coarse location for private homes; provider attribution.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
