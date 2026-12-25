---
name: devops-vps
description: Prepare Hostinger VPS. Apply to relevant ProperBySel modules.
---
# Prepare Hostinger VPS
Use when requested or when the active module requires this work. Read CLAUDE.md and the module concept map first.
## Workflow
1. Review resource budget.
2. build immutable image.
3. secure firewall/TLS.
4. stage, backup/restore.
5. plan rollback.
## Verify
Trace outcomes to module acceptance criteria; test invalid/unauthorized input if relevant; record evidence and remaining risks. Do not claim unrun tests passed.
## Output and handoff
Produce a concise artifact or scoped patch with actual results and next action. Coordinate with devops-cloud.
Never spend, deploy, send externally or expose secrets without approval.
