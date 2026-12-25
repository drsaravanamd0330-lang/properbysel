# 29 — AI property assistant
Phase: III | Status: PROPOSED
## Actors and purpose
Registered buyer,Property owner. Enable ai property assistant without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Parse query"]
  S1["validate filters"]
  S2["retrieve published listings"]
  S3["explain match"]
  S4["review draft description"]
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
1. Parse query.
2. validate filters.
3. retrieve published listings.
4. explain match.
5. review draft description.
## Data and APIs
Entities: ai_runs,saved_searches,properties.
Endpoints: POST /ai/search;POST /ai/listing-draft. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Assistant drawer**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **search chips**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **description review**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] No invented listings.
- [ ] rejects unsafe tool actions.
- [ ] human approves text.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Minimize PII; prompt injection defense; limits.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
