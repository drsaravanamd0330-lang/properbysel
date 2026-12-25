# 09 — Property detail
Phase: MVP | Status: PROPOSED
## Actors and purpose
Guest,Registered buyer. Enable property detail without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Open listing"]
  S1["browse gallery"]
  S2["inspect attributes"]
  S3["save"]
  S4["contact"]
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
1. Open listing.
2. browse gallery.
3. inspect attributes.
4. save.
5. contact.
## Data and APIs
Entities: properties,property_images,property_prices,property_verifications.
Endpoints: GET /properties/{id}/public;POST /leads. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Detail**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **gallery**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **enquiry dialog**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **share**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Price and area basis shown.
- [ ] unavailable listing explained.
- [ ] enquiry validates.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Public fields whitelist; no private documents.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
