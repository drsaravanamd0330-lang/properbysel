# Package validation — 25 December 2026
Actual checks in build environment:
- PASS: exactly 40 module Markdown files, 18 project agents, 26 project SKILL.md definitions, 20 permission rows with 40 module columns.
- PASS: all JSON files and inactive MCP JSON example parse; YAML frontmatter for agents/skills and Compose parse.
- PASS: 97 unique OpenAPI operation IDs, all local $ref targets resolve. This is a design draft, not full semantic contract validation.
- PASS: HTML parsed with Python HTMLParser; embedded JavaScript passes Node syntax check. No browser interaction or visual rendering test was run.
- PASS: Bash syntax; PowerShell script reviewed but not executed (pwsh unavailable).
- PASS: archive integrity via zip test and member count after build.
- NOT RUN: Claude Code CLI loading (not installed), plugin execution, MCP connection, SQL migration, Docker Compose runtime, application tests, provider credentials, deployment, real property verification, browser UI or legal compliance.
No secrets or active credentials are supplied; template environment variables intentionally empty.
