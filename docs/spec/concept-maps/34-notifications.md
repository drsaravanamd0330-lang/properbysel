# 34 — Notifications
Phase: MVP | Status: PROPOSED
## Actors and purpose
Registered buyer,Administrator. Enable notifications without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Set permissions and preferences"]
  S1["generate event"]
  S2["queue"]
  S3["send"]
  S4["retry"]
  S5["opt out"]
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
1. Set permissions and preferences.
2. generate event.
3. queue.
4. send.
5. retry.
6. opt out.
## Data and APIs
Entities: notifications,notification_preferences.
Endpoints: GET /notifications;PATCH /notifications/preferences;POST /notifications/{id}/read. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Notification center**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **preferences**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Opt-out honored.
- [ ] deduped messages.
- [ ] retry capped.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Consent and verified channels; no unsolicited outreach.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
