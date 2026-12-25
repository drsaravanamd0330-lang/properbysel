# Threat model and compliance review
- Auth: Argon2id or proven password hashing, verified email/OTP, expiry and rate limits, session rotation, MFA for administrators, same-site secure HttpOnly cookies, CSRF protection.
- Authorization: deny by default, resource ownership/organization/assignment, explicit document grants, least privilege; test IDOR and role escalation. Public location is approximate.
- Inputs: typed validators, parameterized SQL, CSP, safe HTML, output encoding, file sniffing/size caps, malware scanning, EXIF stripping, signed uploads/downloads.
- Billing: provider-hosted checkout, signature verification, immutable webhook event ID, exact INR paise and server-derived plan amount, reconciliation, authorized refunds.
- AI: published/authorized retrieval, untrusted listing prompt isolation, validated filter schema, no secrets or private documents to AI, cost caps and human review.
- Data: purpose limitation, consent records, retention schedule, redacted logs, scoped access and export/deletion workflows, incident response, tested encrypted backups.
- India: qualified counsel to assess RERA duties, Tamil Nadu RERA, DTCP/CMDA, Patta/EC/survey numbers, DPDP requirements, GST invoices, consumer protection, grievance and terms. Record claims versus verified scope. No title guarantee, automatic fraud finding, unlicensed escrow, investment guarantee or certified valuation.
- Stop release for P0/P1 vulnerability, cross-tenant leak, unbacked destructive migration, incorrect money or credential exposure.
