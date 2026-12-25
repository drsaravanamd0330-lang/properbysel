# The 40 pack modules against the code

Updated 2026-12-25. Compares `docs/spec/concept-maps/` with this repository. **Built** = the module's workflow works and its main acceptance tests are automated. **Partial** = usable, with the gap named. **Not started** = no code. "Built" does not mean released: nothing is deployed, and live providers are untested.

| # | Module | Phase | Status | Gap or note |
|---|---|---|---|---|
| 1 | Public website | MVP | Built | Page text is in code until module 36 exists |
| 2 | Registration and authentication | MVP | Built | Phone OTP instead of passwords. Email and social sign-in not built |
| 3 | Profile management | MVP | Built | Profile, language, devices, data download, deletion |
| 4 | Role and permission management | MVP | Partial | 7 fixed roles, not 20; no role editor. Last admin protected |
| 5 | Property posting | MVP | Built | 8 steps cover the pack's 14 milestones |
| 6 | Property classification | MVP | Built | Admins add types, extra questions and amenity choices. The three groups (homes, land, commercial) and their standard questions stay in code. Names are English only |
| 7 | Advanced search | MVP | Built | Sorting by size, distance and popularity not built |
| 8 | Interactive map | MVP | Built | Web only; no PostGIS |
| 9 | Property detail | MVP | Built | |
| 10 | Media management | MVP | Partial | Upload, order and remove photos. No video or malware scan (needs a scanning service) |
| 11 | Virtual tours | III | Not started | |
| 12 | Saved properties | MVP | Built | No collections |
| 13 | Property comparison | III | Built | |
| 14 | Buyer dashboard | MVP | Built | |
| 15 | Seller dashboard | MVP | Built | |
| 16 | Tenant dashboard | III | Partial | Shares the buyer dashboard |
| 17 | Landlord dashboard | III | Partial | Shares the seller dashboard |
| 18 | Agent and broker dashboard | II | Partial | Agent Pro quota and leads; no teams or lead assignment |
| 19 | Builder and developer dashboard | II | Not started | Builders can post single listings |
| 20 | New project management | II | Not started | |
| 21 | Lead and enquiry management | MVP | Built | |
| 22 | Real-time messaging | III | Partial | Messaging and blocking work; not live-updating |
| 23 | Property visit scheduling | III | Partial | Requests work; no availability slots |
| 24 | Property verification | MVP | Built | Owners request a visit or document review; staff queue. Identity checks are recorded by staff only |
| 25 | Property documents | III | Partial | Private upload and short links; no consent-based sharing |
| 26 | Property valuation | III | Not started | |
| 27 | Home loan calculator | III | Partial | EMI works; no amortisation table |
| 28 | Rental yield calculator | III | Not started | |
| 29 | AI property assistant | III | Not started | Needs an AI provider and budget |
| 30 | AI fraud detection | III | Not started | |
| 31 | Subscription management | II | Partial | Agent Pro; no automatic renewal |
| 32 | Payments and billing | II | Partial | Sandbox tested; Razorpay not run live |
| 33 | Featured advertising | II | Built | |
| 34 | Notifications | MVP | Built | Providers simulated until accounts exist |
| 35 | Reviews and reputation | III | Not started | |
| 36 | Content management | II | Not started | |
| 37 | Property services | III | Not started | |
| 38 | Analytics and reporting | II | Partial | Admin metrics and CSV; none for sellers |
| 39 | Super admin control | MVP | Built | |
| 40 | Security audit and support | MVP | Built | External security audit still needed |

## Suggested order

1. New projects with unit types and availability (19, 20), the largest gap against NoBroker and 99acres.
2. Agency teams and lead assignment (18), then content management (36).
3. Phase III modules, each with its own cost approval as the pack requires.
