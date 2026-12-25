# 19 — Builder and developer dashboard
Phase: II | Status: PROPOSED
## Actors and purpose
Builder,Project developer. Enable builder and developer dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create project"]
  S1["record unit inventory"]
  S2["review regulatory fields"]
  S3["publish"]
  S4["inspect leads"]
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
1. Create project.
2. record unit inventory.
3. review regulatory fields.
4. publish.
5. inspect leads.
## Data and APIs
Entities: projects,project_units,leads.
Endpoints: GET /organisations/{id}/builder-dashboard;POST /projects. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Builder dashboard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **project wizard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **inventory**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Unit totals reconcile.
- [ ] RERA status not inferred.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Org boundaries; moderation before visibility.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
