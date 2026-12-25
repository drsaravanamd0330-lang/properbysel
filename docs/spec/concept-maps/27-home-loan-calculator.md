# 27 — Home loan calculator
Phase: III | Status: PROPOSED
## Actors and purpose
Guest,Registered buyer. Enable home loan calculator without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Input price/down payment/rate/tenure"]
  S1["calculate EMI"]
  S2["show amortization"]
  S3["revise"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Input price/down payment/rate/tenure.
2. calculate EMI.
3. show amortization.
4. revise.
## Data and APIs
Entities: calculator_inputs (ephemeral).
Endpoints: POST /analytics/emi. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **EMI calculator**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **amortization table**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Zero-rate handled.
- [ ] invalid inputs rejected.
- [ ] rounding explained.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No lender offer or approval guarantee.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
