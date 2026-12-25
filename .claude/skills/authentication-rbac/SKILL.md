---
name: authentication-rbac
description: Secure identity and authorization. Apply to relevant ProperBySel modules.
---
# Secure identity and authorization
Use when requested or when the active module requires this work. Read CLAUDE.md and the module concept map first.
## Workflow
1. Hash credentials.
2. throttle OTP.
3. enforce session/MFA.
4. scope permissions by owner/org.
5. test denial.
## Verify
Trace outcomes to module acceptance criteria; test invalid/unauthorized input if relevant; record evidence and remaining risks. Do not claim unrun tests passed.
## Output and handoff
Produce a concise artifact or scoped patch with actual results and next action. Coordinate with security-privacy-reviewer.
Never spend, deploy, send externally or expose secrets without approval.
