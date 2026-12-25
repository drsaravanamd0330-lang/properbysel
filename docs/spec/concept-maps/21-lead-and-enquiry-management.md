# 21 — Lead and enquiry management
Phase: MVP | Status: PROPOSED
## Actors and purpose
Registered buyer,Property owner,Real estate agent,Agency manager. Enable lead and enquiry management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create enquiry"]
  S1["deduplicate"]
  S2["route"]
  S3["contact"]
  S4["record follow-up"]
  S5["close"]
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
1. Create enquiry.
2. deduplicate.
3. route.
4. contact.
5. record follow-up.
6. close.
## Data and APIs
Entities: leads,lead_activities.
Endpoints: GET /leads;POST /leads;PATCH /leads/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Lead list**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **kanban**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **detail**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **activity**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Only participants or assigned agent see lead.
- [ ] stages validated.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Rate limit; no unsolicited contact; audit exports.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
