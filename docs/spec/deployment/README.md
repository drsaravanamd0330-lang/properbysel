# Hostinger VPS deployment plan (template, NOT deployed)
1. Founder approves region, cost, domain, and staging scope; create non-root SSH user; key auth, firewall 22 restricted and 80/443 public; patch OS.
2. Install supported Docker Engine and Compose and Caddy using official vendor instructions. Validate versions and image digests; do not expose DB port.
3. Build app image in CI after actual app exists; run tests and scans, publish reviewed immutable digest only after authorization. Configure APP_IMAGE and database URL pointing to db; create deployment/.env locally with secure secrets and permissions. Never commit it. Validate compose with `docker compose -f deployment/compose.yaml --env-file deployment/.env config --quiet`; then explicitly approve staging startup.
4. Configure DNS A/AAAA only when expected VPS addresses verified; install proxy config, check Caddy validation, HTTPS, health and monitoring. Use separate staging and production databases/credentials.
5. Back up database with pg_dump custom format and object storage; encrypt offsite; test pg_restore into a disposable staging DB. Set RPO/RTO with founder (proposed 24h/4h). Verify restore counts and access.
6. Record prior app digest and migration compatibility before release. Roll back to prior image only if schema compatible; otherwise approved restore plan. Never run volume deletion as a rollback. Require human approval for production.
No working app image, provisioned VPS, DNS, credentials or execution evidence is bundled.
