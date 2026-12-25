# 18 — Agent and broker dashboard
Phase: II | Status: PROPOSED
## Actors and purpose
Real estate agent,Broker,Agency manager. Enable agent and broker dashboard without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Manage organization listings"]
  S1["assign lead"]
  S2["update stage"]
  S3["inspect limits"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Manage organization listings.
2. assign lead.
3. update stage.
4. inspect limits.
## Data and APIs
Entities: organisations,organisation_members,properties,leads,subscriptions.
Endpoints: GET /organisations/{id}/agent-dashboard;POST /leads/{id}/assign. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Agent overview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **inventory**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **team**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **CRM**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Entitlements enforced.
- [ ] other agencies inaccessible.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Assignment scoped to organization; contact consent.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
