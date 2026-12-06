# Handoff

Where things stand on 2026-12-06. See IMPLEMENTATION_STATUS.md for detail.

- Done: Phases 1–4 (first workflow, mobile app, payments in sandbox, admin tools, CI, docs, business package).
- Done (Dec 2026): staff two-step verification, CSRF origin checks, RERA fields, listing allowance and Agent Pro quota, notification channels with opt-in and consent, support tickets and grievances, admin cities/plans/templates/exports/verification checks, Tamil and Hindi infrastructure, calculators, and the missing mobile screens (saved searches, compare, support, notification settings).
- Verified by: 48 API integration tests, 29 unit tests (domain, validation, i18n), typecheck, production web build, Android/iOS/web bundle export, and four browser E2E suites (flow, admin, mobile, features).
- Next: accounts and credentials (MSG91 + DLT, ZeptoMail, WhatsApp Business, Razorpay, S3, Expo/EAS, Apple), lawyer and CA reviews, native-speaker review of Tamil and Hindi, MFA recovery codes, CAPTCHA, load and security testing.
- Running E2E repeatedly from one machine hits the per-IP OTP limit (10 per 10 minutes); restart the API between runs.
- Never run `prisma migrate reset`; tests use `migrate deploy` + truncate on a `_test` database only.
