# 05 — Property posting
Phase: MVP | Status: PROPOSED
## Actors and purpose
Property owner,Property seller,Landlord,Real estate agent. Enable property posting without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Choose transaction"]
  S1["enter category and location"]
  S2["details and price"]
  S3["upload media"]
  S4["preview"]
  S5["submit"]
  S6["moderator review"]
  S7["publish or correct"]
  S0 --> S1
  S1 --> S2
  S2 --> S3
  S3 --> S4
  S4 --> S5
  S5 --> S6
  S6 --> S7
  S7 --> G{"Validation and permission OK?"}
  G -->|yes| OK["Persist / return permitted result"]
  G -->|no| E["Explain error; keep safe state"]
  E --> S0
```
## Workflow and business rules
1. Choose transaction.
2. enter category and location.
3. details and price.
4. upload media.
5. preview.
6. submit.
7. moderator review.
8. publish or correct.
## Data and APIs
Entities: properties,property_attributes,property_prices,property_status_history.
Endpoints: POST /properties;PATCH /properties/{id};POST /properties/{id}/submit;POST /properties/{id}/moderate. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **My listings**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **14-step wizard**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **preview**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **review**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Draft survives reload.
- [ ] missing required fields blocked.
- [ ] unapproved listing private.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Owner or authorized org only; moderation separation.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
