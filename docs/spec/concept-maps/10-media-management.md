# 10 — Media management
Phase: MVP | Status: PROPOSED
## Actors and purpose
Property owner,Real estate agent,Administrator. Enable media management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Request upload"]
  S1["validate type and size"]
  S2["scan"]
  S3["generate thumbnail"]
  S4["attach"]
  S5["reorder"]
  S6["remove"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> S4
  S4 --> S5
  S5 --> S6
  S6 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Request upload.
2. validate type and size.
3. scan.
4. generate thumbnail.
5. attach.
6. reorder.
7. remove.
## Data and APIs
Entities: property_images,property_videos,property_floorplans.
Endpoints: POST /media/uploads;POST /media/{id}/complete;DELETE /media/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Upload tray**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **gallery manager**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **moderation**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Invalid files refused.
- [ ] pending files hidden.
- [ ] EXIF removed from public images.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Signed upload; malware scanning; private originals.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
