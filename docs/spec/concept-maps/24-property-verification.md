# 24 — Property verification
Phase: MVP | Status: PROPOSED
## Actors and purpose
Property verification officer,Property owner,Administrator. Enable property verification without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Submit evidence"]
  S1["queue review"]
  S2["inspect"]
  S3["record scope"]
  S4["request correction"]
  S5["approve or decline"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> S4
  S4 --> S5
  S5 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Submit evidence.
2. queue review.
3. inspect.
4. record scope.
5. request correction.
6. approve or decline.
## Data and APIs
Entities: property_verifications,verification_events,property_documents.
Endpoints: POST /verification;GET /verification/queue;POST /verification/{id}/decision. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Verification wizard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **queue**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **evidence review**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Badge names exact verification scope.
- [ ] reasons/audit retained.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No title guarantee; reviewer access restricted.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
