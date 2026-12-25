# 38 — Analytics and reporting
Phase: II | Status: PROPOSED
## Actors and purpose
Agency manager,Builder,Administrator,Finance and billing officer. Enable analytics and reporting without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Choose scope/date"]
  S1["aggregate events"]
  S2["filter"]
  S3["export authorized report"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Choose scope/date.
2. aggregate events.
3. filter.
4. export authorized report.
## Data and APIs
Entities: analytics_events,leads,payments.
Endpoints: GET /analytics/overview;GET /analytics/reports. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Analytics overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **report builder**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Totals reconcile.
- [ ] no cross-org data.
- [ ] empty range displayed.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Minimize PII; audit exports.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
