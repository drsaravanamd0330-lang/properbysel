# 02 — Registration and authentication
Phase: MVP | Status: PROPOSED
## Actors and purpose
Guest,Registered buyer,Administrator. Enable registration and authentication without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Register"]
  S1["verify email or OTP"]
  S2["sign in"]
  S3["recover password"]
  S4["revoke session"]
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
1. Register.
2. verify email or OTP.
3. sign in.
4. recover password.
5. revoke session.
## Data and APIs
Entities: users,auth_sessions,consent_records.
Endpoints: POST /auth/register;POST /auth/verify;POST /auth/login;POST /auth/logout;POST /auth/reset. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Login**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **registration**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **OTP**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **password reset**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **MFA**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Expired OTP rejected.
- [ ] session revocation effective.
- [ ] admin MFA.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
Hash passwords; throttle OTP; generic auth errors.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
