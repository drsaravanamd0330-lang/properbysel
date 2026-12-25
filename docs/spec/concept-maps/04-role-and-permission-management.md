# 04 — Role and permission management
Phase: MVP | Status: PROPOSED
## Actors and purpose
Administrator,Super administrator. Enable role and permission management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create role"]
  S1["select grants"]
  S2["review scope"]
  S3["approve"]
  S4["audit changes"]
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
1. Create role.
2. select grants.
3. review scope.
4. approve.
5. audit changes.
## Data and APIs
Entities: roles,permissions,user_roles,role_permissions,audit_logs.
Endpoints: GET /roles;POST /roles;PATCH /roles/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Role list**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **permission editor**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **audit**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Unauthorized grants denied.
- [ ] last super admin protected.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No self-escalation; organization and ownership checks.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
