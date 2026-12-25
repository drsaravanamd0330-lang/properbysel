# 32 — Payments and billing
Phase: II | Status: PROPOSED
## Actors and purpose
Finance and billing officer,Registered buyer. Enable payments and billing without exposing unauthorized data.
## Concept map
```mermaid
flowchart TD
  S0["Create order"]
  S1["provider checkout"]
  S2["validate webhook"]
  S3["reconcile"]
  S4["invoice"]
  S5["refund if approved"]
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
1. Create order.
2. provider checkout.
3. validate webhook.
4. reconcile.
5. invoice.
6. refund if approved.
## Data and APIs
Entities: payments,invoices,refunds.
Endpoints: POST /payments/orders;POST /payments/webhook;GET /invoices;POST /payments/{id}/refund. See API contract; enforce ownership, organization and scope checks before mutations.
## Screens
- **Checkout**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **payment history**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **invoice**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
- **reconciliation**: desktop: primary content with contextual actions; mobile: full-width content and sticky primary action only if actionable; keyboard order follows reading order. Use module-specific inputs from workflow, and display loading, empty, permission-denied, offline and retry states.
## Acceptance tests
- [ ] Duplicate webhook idempotent.
- [ ] amount/currency reconciled.
- [ ] failed checkout recoverable.
- [ ] Verify invalid input, unauthorized request, empty state and network failure.
## Security / privacy
No card storage; finance approval; exact minor units.
## Handoff
Architecture confirms data/API; designer confirms mobile layout; developer implements vertical slice; QA executes assertions; security reviews; coordinator records status. No production release until approved.
