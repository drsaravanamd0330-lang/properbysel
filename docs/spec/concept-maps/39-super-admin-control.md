# 39 — Super admin control
Phase: MVP | Status: PROPOSED
## Actors and purpose
Super administrator,Administrator. Enable super admin control without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Review queues"]
  S1["manage users"]
  S2["configure settings"]
  S3["audit actions"]
  S4["review system health"]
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
1. Review queues.
2. manage users.
3. configure settings.
4. audit actions.
5. review system health.
## Data and APIs
Entities: users,system_settings,audit_logs,reports.
Endpoints: GET /admin/overview;GET /admin/audit;PATCH /admin/settings. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Admin dashboard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **settings**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **moderation queue**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] MFA required.
- [ ] sensitive mutations audited.
- [ ] fail closed.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No unrestricted impersonation; break-glass approval.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
