# 22 — Real-time messaging
Phase: III | Status: PROPOSED
## Actors and purpose
Registered buyer,Property owner,Customer support executive. Enable real-time messaging without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Open authorized conversation"]
  S1["send"]
  S2["receive"]
  S3["report or block"]
  S4["close"]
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
1. Open authorized conversation.
2. send.
3. receive.
4. report or block.
5. close.
## Data and APIs
Entities: conversations,messages,reports.
Endpoints: GET /messages/conversations;POST /messages/conversations/{id}/messages. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Inbox**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **thread**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **report modal**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Unauthorized websocket and attachment requests denied.
- [ ] block enforced.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Participant checks per message; moderation access logged.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
