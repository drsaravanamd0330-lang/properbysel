# Architecture decision proposal
Inspect existing repo; otherwise Next.js App Router + TypeScript + Tailwind + accessible components + Motion + Lucide; initial modular monolith server routes backed by PostgreSQL/PostGIS, typed ORM with migrations, Redis only if justified, S3-compatible media storage with CDN, MapLibre or approved map vendor; optional AI provider adapter, queue for media/notification jobs. REST /api/v1 and OpenAPI. Native React Native/Flutter later; PWA first.
```mermaid
flowchart LR
 Browser[Web / PWA] --> Edge[HTTPS reverse proxy]
 Edge --> App[Next.js modular app]
 App --> DB[(PostgreSQL / PostGIS)]
 App --> Media[(S3 media / private docs)]
 App --> Queue[Background jobs]
 Queue --> Providers[Maps / SMTP / AI / payments]
 App --> Audit[Redacted logs / metrics]
```
Domains: identity, listings, search, media, moderation, engagement, billing, projects, content, analytics, support. Begin with one app and internal interfaces; split only with measured need. Auth server sessions, authorization middleware plus resource checks. Public-only projections separate from private records. Feature flags for unimplemented modules. No public DB port.
