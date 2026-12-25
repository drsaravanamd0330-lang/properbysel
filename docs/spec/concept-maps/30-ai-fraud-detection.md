# 30 — AI fraud detection
Phase: III | Status: PROPOSED
## Actors and purpose
Property verification officer,Administrator. Enable ai fraud detection without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Check duplicates and anomalies"]
  S1["create flag"]
  S2["human review"]
  S3["resolve"]
  S4["appeal"]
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
1. Check duplicates and anomalies.
2. create flag.
3. human review.
4. resolve.
5. appeal.
## Data and APIs
Entities: moderation_flags,verification_events.
Endpoints: POST /ai/flags;GET /ai/flags;PATCH /ai/flags/{id}. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Flag queue**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **duplicate comparison**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **resolution**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] No automatic fraud label.
- [ ] reasons and false positives recorded.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Restricted access; no data sent to AI without authority.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
