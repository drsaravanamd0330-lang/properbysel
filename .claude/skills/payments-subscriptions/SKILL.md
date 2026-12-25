---
name: payments-subscriptions
description: Build billing safely. Apply to relevant ProperBySel modules.
---
# Build billing safely
Use when requested or when the active module requires this work. Read CLAUDE.md and the module concept map first.
## Workflow
1. Use minor units.
2. create order.
3. verify webhook.
4. dedupe.
5. reconcile.
6. approved refund.
7. test sandbox.
## Verify
Trace outcomes to module acceptance criteria; test invalid/unauthorized input if relevant; record evidence and remaining risks. Do not claim unrun tests passed.
## Output and handoff
Produce a concise artifact or scoped patch with actual results and next action. Coordinate with payment-integration.
Never spend, deploy, send externally or expose secrets without approval.
