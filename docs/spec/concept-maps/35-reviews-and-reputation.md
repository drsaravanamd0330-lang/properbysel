# 35 — Reviews and reputation
Phase: III | Status: PROPOSED
## Actors and purpose
Registered buyer,Customer support executive,Administrator. Enable reviews and reputation without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Submit review"]
  S1["check eligibility"]
  S2["moderate"]
  S3["publish"]
  S4["report"]
  S5["respond"]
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
1. Submit review.
2. check eligibility.
3. moderate.
4. publish.
5. report.
6. respond.
## Data and APIs
Entities: reviews,reports.
Endpoints: POST /reviews;GET /reviews;POST /reviews/{id}/report. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Review list**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **review form**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **moderation**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] No fabricated reviews.
- [ ] abusive review can be reported.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Avoid private details; transparent moderation.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
