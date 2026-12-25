# 40 — Security audit and support
Phase: MVP | Status: PROPOSED
## Actors and purpose
Customer support executive,Administrator,Super administrator. Enable security audit and support without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Report issue"]
  S1["triage"]
  S2["assign"]
  S3["resolve"]
  S4["review incident"]
  S5["process privacy requests"]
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
1. Report issue.
2. triage.
3. assign.
4. resolve.
5. review incident.
6. process privacy requests.
## Data and APIs
Entities: support_tickets,audit_logs,privacy_requests,reports.
Endpoints: POST /support/tickets;GET /support/tickets;PATCH /support/tickets/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Help center**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **ticket queue**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **incident dashboard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Tickets isolated.
- [ ] critical alerts escalate.
- [ ] deletion workflow tracked.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Redact sensitive data; incident and restore runbook.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
