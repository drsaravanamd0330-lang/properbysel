# Integration registry (all proposed; no live credentials)

| Service | Interface / minimum scope | Test / activation gate |
|---|---|---|
| GitHub | local git, reviewed MCP optional | read test repo; explicit push consent |
| PostgreSQL/PostGIS | app DB role; MCP staging read-only optional | migrations, restore and isolation |
| Redis | private queue/cache role | retry and deduplication |
| Object storage | scoped bucket keys | signed URL expiry, upload scan |
| Maps/geocoding | restricted public key and server key | attribution, billing limits, bounds |
| OAuth | minimal profile/email scopes | redirect and CSRF |
| SMTP/email | transactional sender only | sandbox recipient; opt-out |
| SMS OTP | approved messaging account | throttle and expiry |
| WhatsApp Business | approved templates and consent | test number, no bulk spam |
| Razorpay | sandbox API + webhook secret | signature, amount and duplicate events |
| AI providers | provider adapter with redacted inputs | grounding, latency and budget |
| Web push | VAPID and user opt-in | unsubscribe and revoke |
| Analytics | consent-aware aggregate events | redaction and opt-out |
| Search Console | verified domain | human ownership approval |
| Monitoring | redacted errors and uptime | alert routing, no PII |
| Backup storage | write/read separate role | restore drill |
| Verification vendors | authorized access only | legal review and scope labels |
