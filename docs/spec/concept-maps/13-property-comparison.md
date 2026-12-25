# 13 — Property comparison
Phase: III | Status: PROPOSED
## Actors and purpose
Registered buyer,Guest. Enable property comparison without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Select up to four listings"]
  S1["normalize comparable fields"]
  S2["highlight differences"]
  S3["remove"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Select up to four listings.
2. normalize comparable fields.
3. highlight differences.
4. remove.
## Data and APIs
Entities: property_comparisons,properties.
Endpoints: POST /comparisons;GET /comparisons/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Compare tray**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **comparison table**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Fifth item rejected.
- [ ] unknown values shown as unknown.
- [ ] incompatible area basis labeled.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Public listing fields only; private comparison ownership.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
