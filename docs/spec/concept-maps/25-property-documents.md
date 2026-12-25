# 25 — Property documents
Phase: III | Status: PROPOSED
## Actors and purpose
Property owner,Property verification officer,Legal service provider. Enable property documents without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Upload privately"]
  S1["scan"]
  S2["request access"]
  S3["approve scoped access"]
  S4["revoke or delete"]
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
1. Upload privately.
2. scan.
3. request access.
4. approve scoped access.
5. revoke or delete.
## Data and APIs
Entities: property_documents,audit_logs.
Endpoints: POST /documents;POST /documents/{id}/access;DELETE /documents/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Document vault**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **access requests**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **document viewer**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Unauthorized download 403/404.
- [ ] short-lived link expires.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No public bucket or permanent links; retention review.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
