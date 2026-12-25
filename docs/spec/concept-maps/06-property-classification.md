# 06 — Property classification
Phase: MVP | Status: PROPOSED
## Actors and purpose
Administrator,Content manager. Enable property classification without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create category"]
  S1["define typed fields"]
  S2["configure amenities"]
  S3["publish schema"]
  S4["preserve old listing versions"]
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
1. Create category.
2. define typed fields.
3. configure amenities.
4. publish schema.
5. preserve old listing versions.
## Data and APIs
Entities: property_categories,property_subcategories,amenities,property_attributes.
Endpoints: GET /categories;POST /categories;PATCH /categories/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Category tree**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **attribute editor**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **amenity list**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Land hides bedroom fields.
- [ ] migration keeps prior listings valid.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Admin-only taxonomy mutations.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
