# 28 — Rental yield calculator
Phase: III | Status: PROPOSED
## Actors and purpose
Property investor,Guest. Enable rental yield calculator without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Enter purchase cost and rental income"]
  S1["set expenses/vacancy"]
  S2["compute scenarios"]
  S0 --> S1
  S1 --> S2
  S2 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Enter purchase cost and rental income.
2. set expenses/vacancy.
3. compute scenarios.
## Data and APIs
Entities: calculator_inputs (ephemeral).
Endpoints: POST /analytics/yield. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Yield calculator**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **scenarios**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Zero investment rejected.
- [ ] gross/net formulas disclosed.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No investment guarantee; explicit assumptions.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
