# 26 — Property valuation
Phase: III | Status: PROPOSED
## Actors and purpose
Property investor,Registered buyer. Enable property valuation without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Enter attributes"]
  S1["retrieve comparable observations"]
  S2["calculate range"]
  S3["show limitations"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Enter attributes.
2. retrieve comparable observations.
3. calculate range.
4. show limitations.
## Data and APIs
Entities: properties,property_prices,valuations.
Endpoints: POST /analytics/valuation. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Valuation form**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **result range**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **comparison evidence**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] No estimate without adequate data.
- [ ] source and date shown.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No certified valuation claim; avoid personal data.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
