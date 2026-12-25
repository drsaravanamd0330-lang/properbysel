# 11 — Virtual tours
Phase: III | Status: PROPOSED
## Actors and purpose
Property owner,Guest. Enable virtual tours without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Upload panorama or plan"]
  S1["validate rights"]
  S2["process"]
  S3["preview"]
  S4["publish"]
  S5["navigate tour"]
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
1. Upload panorama or plan.
2. validate rights.
3. process.
4. preview.
5. publish.
6. navigate tour.
## Data and APIs
Entities: property_videos,property_floorplans.
Endpoints: POST /media/tours;GET /media/tours/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Tour viewer**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **floor plan**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **upload editor**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Keyboard exit and static fallback.
- [ ] tour lazy loaded.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No unrestricted external embeds; rights confirmation.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
