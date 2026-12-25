# 31 — Subscription management
Phase: II | Status: PROPOSED
## Actors and purpose
Real estate agent,Builder,Property owner,Finance and billing officer. Enable subscription management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Compare plans"]
  S1["select"]
  S2["initiate payment"]
  S3["activate on verified event"]
  S4["renew/cancel"]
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
1. Compare plans.
2. select.
3. initiate payment.
4. activate on verified event.
5. renew/cancel.
## Data and APIs
Entities: subscription_plans,subscriptions,payments.
Endpoints: GET /subscriptions/plans;POST /subscriptions;POST /subscriptions/{id}/cancel. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Plan cards**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **subscription**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **renewal**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Entitlements derived server-side.
- [ ] expiry enforced.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No activation on browser callback alone.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
