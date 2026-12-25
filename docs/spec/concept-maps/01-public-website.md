# 01 — Public website
Phase: MVP | Status: PROPOSED
## Actors and purpose
Guest,Content manager. Enable public website without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Choose transaction"]
  S1["select city"]
  S2["open category"]
  S3["view published listing"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Choose transaction.
2. select city.
3. open category.
4. view published listing.
## Data and APIs
Entities: content_pages,properties.
Endpoints: GET /content/pages;GET /properties. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Home**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **city landing**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **category**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **about**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **contact**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **FAQ**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Navigation and deep links work.
- [ ] unpublished listings never appear.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Published-only projection and SEO index rules.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
