# 37 — Property services
Phase: III | Status: PROPOSED
## Actors and purpose
Legal service provider,Registered buyer,Administrator. Enable property services without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Find service"]
  S1["inspect verified scope"]
  S2["request quote"]
  S3["connect"]
  S4["report"]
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
1. Find service.
2. inspect verified scope.
3. request quote.
4. connect.
5. report.
## Data and APIs
Entities: service_providers,service_requests.
Endpoints: GET /services;POST /services/requests. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Service directory**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **profile**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **request**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] No endorsement claims.
- [ ] quote consent recorded.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Credential review; no unauthorized legal/financial advice.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
