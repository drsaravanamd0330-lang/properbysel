# 03 — Profile management
Phase: MVP | Status: PROPOSED
## Actors and purpose
Registered buyer,Property owner. Enable profile management without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Open profile"]
  S1["edit preferences"]
  S2["save"]
  S3["review security"]
  S4["request deletion"]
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
1. Open profile.
2. edit preferences.
3. save.
4. review security.
5. request deletion.
## Data and APIs
Entities: user_profiles,notification_preferences,privacy_requests.
Endpoints: GET /profiles/me;PATCH /profiles/me;POST /profiles/me/privacy-requests. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Profile**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **preferences**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **security**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **privacy**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Only own profile editable.
- [ ] contact visibility defaults private.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No raw identity docs in profile response.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
