# 20 — New project management
Phase: II | Status: PROPOSED
## Actors and purpose
Builder,Project developer,Administrator. Enable new project management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create project"]
  S1["add buildings and unit types"]
  S2["set availability"]
  S3["submit"]
  S4["review"]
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
2. add buildings and unit types.
3. set availability.
4. submit.
5. review.
## Data and APIs
Entities: projects,project_buildings,project_units.
Endpoints: GET /projects;POST /projects/{id}/units;POST /projects/{id}/submit. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Project directory**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **detail**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **tower/unit grid**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Units cannot belong to wrong project.
- [ ] public availability reflects updates.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Do not expose buyer/reservation details.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
