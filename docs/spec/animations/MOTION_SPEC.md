# Motion design
CSS/Motion by default; GSAP only after profiling; Three.js optional phase III. No auto-play audio. Honor prefers-reduced-motion and pause long-running content. Keep focus stable; disable motion in reduced mode. Use transform/opacity, no layout thrash.

| Motion | Trigger | Duration / behavior | Reduced motion |
|---|---|---|---|
| Logo entrance | Initial load | 180ms fade | Instant/static equivalent |
| Page transition | Route change | 160ms fade | Instant/static equivalent |
| Hero image crossfade | User selects image | 300ms fade | Instant/static equivalent |
| Architectural video | Explicit play | User-controlled playback | Instant/static equivalent |
| Parallax imagery | Scroll | Subtle 8px max | Instant/static equivalent |
| Scroll reveal | Intersection | 200ms fade once | Instant/static equivalent |
| Property card entrance | Results load | 180ms 6px rise | Instant/static equivalent |
| Image hover zoom | Pointer or focus | 180ms scale 1.03 | Instant/static equivalent |
| Search bar expansion | Focus | 160ms expand | Instant/static equivalent |
| Mega menu | Menu toggle | 180ms reveal | Instant/static equivalent |
| Map marker focus | Marker select | 150ms emphasis | Instant/static equivalent |
| Map cluster expansion | Zoom change | 200ms cluster update | Instant/static equivalent |
| Compare transition | Compare select | 180ms fade | Instant/static equivalent |
| Wishlist toggle | Save click | 120ms icon state | Instant/static equivalent |
| Skeleton loading | While fetching | Static or slow shimmer | Instant/static equivalent |
| Dashboard counters | Data refresh | 250ms count to actual value | Instant/static equivalent |
| Chart transition | Data refresh | 250ms interpolation | Instant/static equivalent |
| Form progress | Step change | 160ms step state | Instant/static equivalent |
| Success confirmation | Successful response | 180ms confirmation | Instant/static equivalent |
| Notification drawer | Bell click | 180ms slide | Instant/static equivalent |
| Modal/drawer | Open / close | 180ms slide/fade | Instant/static equivalent |
| Interactive floor plan | Select room | 150ms highlight | Instant/static equivalent |
| 360 tour controls | Manual drag | Manual pan only | Instant/static equivalent |
| Optional 3D model | Explicit load | Manual orbit, lazy loaded | Instant/static equivalent |
| EMI output change | Input change | 150ms number update | Instant/static equivalent |
| Neighbourhood map | Map filter | 200ms map transition | Instant/static equivalent |
| Posting wizard | Next / back | 180ms step slide | Instant/static equivalent |
| Language switch | Locale change | 120ms fade | Instant/static equivalent |
| Theme transition | Theme switch | 160ms color | Instant/static equivalent |
| Onboarding tutorial | Next / skip | 160ms step highlight | Instant/static equivalent |
