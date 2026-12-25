# 33 — Featured advertising
Phase: II | Status: PROPOSED
## Actors and purpose
Property owner,Content manager,Finance and billing officer. Enable featured advertising without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Select promotion"]
  S1["check listing approved"]
  S2["pay"]
  S3["schedule"]
  S4["label placement"]
  S5["expire"]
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
1. Select promotion.
2. check listing approved.
3. pay.
4. schedule.
5. label placement.
6. expire.
## Data and APIs
Entities: promotions,payments.
Endpoints: POST /promotions;GET /promotions;PATCH /promotions/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Promotion editor**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **campaign dashboard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Expired promotions removed.
- [ ] sponsored label always present.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No bypass of listing review; no fake impressions.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
