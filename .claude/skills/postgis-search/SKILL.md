---
name: postgis-search
description: Build geospatial search. Apply to relevant ProperBySel modules.
---
# Build geospatial search
Use when requested or when the active module requires this work. Read CLAUDE.md and the module concept map first.
## Workflow
1. Validate bounds and radius.
2. create spatial index.
3. use approximate public coordinates.
4. test map/list sync.
## Verify
Trace outcomes to module acceptance criteria; test invalid/unauthorized input if relevant; record evidence and remaining risks. Do not claim unrun tests passed.
## Output and handoff
Produce a concise artifact or scoped patch with actual results and next action. Coordinate with gis-map-integration.
Never spend, deploy, send externally or expose secrets without approval.
