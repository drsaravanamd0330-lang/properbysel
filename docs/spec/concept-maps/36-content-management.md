# 36 — Content management
Phase: II | Status: PROPOSED
## Actors and purpose
Content manager,Administrator. Enable content management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Draft page"]
  S1["preview"]
  S2["review"]
  S3["publish"]
  S4["revise"]
  S5["archive"]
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
1. Draft page.
2. preview.
3. review.
4. publish.
5. revise.
6. archive.
## Data and APIs
Entities: content_pages,articles.
Endpoints: GET /content/pages;POST /content/pages;PATCH /content/pages/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Page editor**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **article list**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **preview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Draft not indexed.
- [ ] version history.
- [ ] safe rich text.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Sanitize HTML; publication approval.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
