# IZZOLLI Tech Implementation Plan

> Source of truth: `IZZOLLI_TECH_PROJECT_SPEC.md`
>
> Status legend: `[ ]` not started, `[~]` in progress, `[x]` complete.

## Architecture

- Framework: Next.js 16 App Router, TypeScript strict mode, React 19, Tailwind CSS 4.
- Backend: Next.js Route Handlers in the Node.js runtime with Mongoose.
- Structure: `app/` routes and layouts, `components/` presentation, `lib/` infrastructure and authorization helpers, `models/` Mongoose schemas, `services/` business operations, `types/` shared contracts.
- Forms: React Hook Form + Zod; server validation remains authoritative.
- Icons: Lucide React.
- Auth: HTTP-only, server-validated sessions; Argon2id preferred, bcrypt acceptable only after implementation review.
- Data: MongoDB with centralized hot-reload-safe connection, indexes, pagination, and transactions for atomic workflows.
- Storage: no file uploads or file-storage provider in the MVP; external HTTPS links and manual document verification only.
- UI: server components by default, light-only, mobile-first, accessible, and permission-filtered.

## Missing real-world inputs

- MongoDB connection URI and database name.
- `AUTH_SECRET`.
- Real university/course/business/contact data.
- Official payment instructions and contact channels.
- Email provider credentials, if email verification/reset is enabled.

No statistics, testimonials, requirements, prices, or contacts will be invented.

## Phase 1 — Foundation

- [x] Inspect workspace and existing configuration.
- [x] Read the complete project specification.
- [x] Confirm Next.js, React, TypeScript, Tailwind, and strict configuration.
- [x] Add MongoDB, Mongoose, Zod, React Hook Form, Lucide, and bcrypt dependencies.
- [x] Establish root project structure for routes, components, models, services, validation, and auth.
- [x] Establish MongoDB connection utility with development hot-reload caching.
- [x] Add design tokens and reusable button, card, badge, and skeleton primitives.
- [x] Replace starter UI with a professional IZZOLLI foundation landing shell.
- [x] Add loading/error/not-found/unauthorized/forbidden states.
- [x] Add `.env.example` and document setup.
- [x] Run build and type checks.

### Phase 1 acceptance
- [x] Application starts without a database when public foundation routes do not require one.
- [x] MongoDB connection can be enabled through environment variables.
- [x] No starter-page copy or placeholder interaction remains.
- [x] Shared UI primitives and route fallbacks are buildable.

## Phase 2 — Authentication and permissions

- [ ] Add `User`, `Session`, `Role`, `Permission`, `InvitationCode`, reset/verification token, and audit models.
- [ ] Add password hashing, random session IDs, cookie management, expiry, revocation, and logout.
- [ ] Add login and student/business registration route handlers.
- [ ] Add atomic hashed invitation-code redemption.
- [ ] Add central permission registry and server authorization helpers.
- [ ] Protect private pages and API routes.
- [ ] Implement server-side `/` dashboard redirection.
- [ ] Add local-only super-admin seed.

## Phase 3 — Public website

- [ ] Build home, about, services, admissions, courses, business, events, careers, contact, login, and get-started routes.
- [ ] Build public university discovery and detail pages.
- [ ] Build public course discovery and detail pages.
- [ ] Use only database/admin-entered content.

## Phase 4 — Admissions

- [ ] University, program, cycle, application, advisor, and status history models.
- [ ] Dynamic form definitions/submissions with immutable schema versions.
- [ ] Application lifecycle and server workflow actions.
- [ ] External-link document checklist and manual verification.
- [ ] Student and advisor/admin dashboards.

## Phase 5 — Learning

- [ ] Course hierarchy, plans, lesson progress, and enrollment models.
- [ ] External lesson/PDF resource links.
- [ ] Manual payment and finance verification.
- [ ] Assignments/submissions/grading and quizzes/attempts.
- [ ] Announcements and progress reports.

## Phase 6 — Business

- [ ] Business profiles and independent registration.
- [ ] Service, meeting, and hiring request workflows.
- [ ] Meeting approval/rescheduling with overlap prevention.
- [ ] Business dashboard and admin management.

## Phase 7 — Events and careers

- [ ] Events, requests, volunteer applications, worker assignments, and tasks.
- [ ] Public jobs and accountless applications.
- [ ] HR review, interviews, and status updates.

## Phase 8 — Notifications and reporting

- [ ] In-app notifications and read/navigation state.
- [ ] Admissions, learning, business, events, and careers reports.
- [ ] Audit log viewing for authorized administrators.

## Phase 9 — Hardening and release

- [ ] Security and authorization tests.
- [ ] Workflow and concurrency tests.
- [ ] Responsive and accessibility checks.
- [ ] Lint, type-check, build, and relevant test suites.
- [ ] Update setup and deployment documentation.

