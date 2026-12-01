# Security Review Status

This review records concrete findings and their workspace implementation status.

| Severity | Area | Status | Resolution |
|---|---|---|---|
| High | Quiz attempt limit | Fixed | Attempt creation and count validation run in a MongoDB transaction; databases without transaction support return a setup-required 503. |
| High | Manual payment amount | Fixed | Submitted amount must exactly match the selected subscription-plan price; submitted currency must match the plan when supplied. |
| Medium | Payment status transitions | Fixed | Finance review uses a transaction, rejects terminal-state re-review, and records payment, enrollment, audit, and notification updates within the integrity boundary. |

Additional controls present:

- Passwords use bcrypt with a cost of 12.
- Session identifiers are opaque, hashed in database storage, and stored in HTTP-only cookies.
- Protected APIs require authenticated principals and granular permission checks.
- Student resource routes verify ownership.
- Invitation code redemption is guarded and atomic for supported MongoDB deployments.
- Mutating routes require same-origin checks.
- Request bodies use Zod or strict Zod-derived schemas.
- Audit-log writes use append-only application behavior.
- External HTTP/HTTPS links are validated before use.
- Local super-admin seeding refuses production mode and never resets an existing password.

Not live-verified:

- MongoDB replica-set/Atlas transaction behavior.
- Authentication and workflow behavior against a running database.
- Deployment security such as reverse-proxy headers and TLS termination.
