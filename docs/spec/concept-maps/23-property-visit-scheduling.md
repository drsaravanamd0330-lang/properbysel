# 23 — Property visit scheduling
Phase: III | Status: PROPOSED
## Actors and purpose
Registered buyer,Property owner,Real estate agent. Enable property visit scheduling without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Select availability"]
  S1["request slot"]
  S2["confirm"]
  S3["reschedule"]
  S4["cancel"]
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
1. Select availability.
2. request slot.
3. confirm.
4. reschedule.
5. cancel.
## Data and APIs
Entities: appointments,notifications.
Endpoints: POST /appointments;PATCH /appointments/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Calendar**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **booking dialog**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **appointments**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Concurrent booking collision prevented.
- [ ] timezone explicit.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Address revealed only after consent; reminders opt-in.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
