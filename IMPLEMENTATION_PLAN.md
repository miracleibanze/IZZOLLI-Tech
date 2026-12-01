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

- [x] Add `User`, `Session`, `Role`, `Permission`, `InvitationCode`, reset/verification token, and audit models.
- [x] Add password hashing, random session IDs, cookie management, expiry, revocation, and logout.
- [x] Add login and student/business registration route handlers.
- [x] Add atomic hashed invitation-code redemption.
- [x] Add central permission registry and server authorization helpers.
- [x] Protect private pages and API routes.
- [x] Implement server-side `/` dashboard redirection.
- [x] Add local-only super-admin seed.

### Phase 2 acceptance
- [x] Student and business registration forms have working App Router pages.
- [x] Login and password-change pages are connected to database-backed sessions.
- [x] Student, business, staff, and root dashboard routing is implemented.
- [x] Built-in roles/permissions can be synchronized by a development-only seed.
- [x] Focused permission and registration-validation tests pass.

Known Phase 2 limitations:
- Password reset and email verification token records exist, but flows are not yet implemented.
- `.env.example`, local setup, and seed scripts are documented.
- A real MongoDB instance and seed credentials are not supplied in the workspace.

## Phase 3 — Public website

- [x] Build home, about, services, admissions, courses, business, events, careers, contact, login, and get-started routes.
- [x] Build public university discovery and detail pages.
- [x] Build public course discovery and detail pages.
- [x] Use only database/admin-entered content.

Phase 3 notes:
- Public university discovery reads only `PUBLISHED` university records.
- The course catalog and careers listings remain empty until their Phase 5 and Phase 7 data workflows are implemented.
- Official contact data is not fabricated.

## Phase 4 — Admissions

- [~] University, program, cycle, application, advisor, and status history models.
- [ ] Dynamic form definitions/submissions with immutable schema versions.
- [ ] Application lifecycle and server workflow actions.
- [ ] External-link document checklist and manual verification.
- [ ] Student and advisor/admin dashboards.

Phase 4 implemented so far:
- University and program records are modeled.
- Student admission application creation and ownership reads are implemented.
- Admin university creation and listing endpoints enforce granular permissions.
- Published university records are visible in public discovery.
- Dynamic form, submission, document checklist, and status history persistence structures exist.

Phase 4 remaining:
- Admin/advisor workflow actions and dynamic form server validation.
- Student and advisor dashboards backed by application records.

## Phase 5 — Learning

- [~] Course hierarchy, plans, lesson progress, and enrollment models.
- [ ] External lesson/PDF resource links.
- [~] Manual payment and finance verification.
- [ ] Assignments/submissions/grading and quizzes/attempts.
- [ ] Announcements and progress reports.

Phase 5 implemented so far:
- Course hierarchy, plans, enrollment, payment, assignment, quiz, grade, and lesson-progress schemas exist.
- Public published-course catalog/detail pages exist.
- Student enrollment and manual payment submission routes exist.
- Finance-admin payment verification activates or rejects enrollment server-side.
- Server-derived lesson progress and course percentage calculation exist.

Phase 5 remaining:
- Admin/lecturer CRUD and assignment/quiz submission/grading workflows.
- Announcements and published-grade views.

## Phase 6 — Business

- [~] Business profiles and independent registration.
- [ ] Service, meeting, and hiring request workflows.
- [~] Meeting approval/rescheduling with overlap prevention.
- [ ] Business dashboard and admin management.

Phase 6 implemented so far:
- Business, business request, meeting, and hiring request schemas exist.
- Business profile upsert/read and meeting-request APIs exist.
- Meeting requests reject past preferred times and reject exact confirmed-time conflicts.

Phase 6 remaining:
- Service and hiring request routes.
- Admin approval/rescheduling and full overlap duration handling.
- Business dashboard rendering backed by real records.

## Phase 7 — Events and careers

- [~] Events, requests, volunteer applications, worker assignments, and tasks.
- [~] Public jobs and accountless applications.
- [ ] HR review, interviews, and status updates.

Phase 7 implemented so far:
- Event, event request, volunteer, job, job application, and interview-ready schemas exist.
- Public job list/detail pages read only published, unexpired jobs.
- Accountless job application route validates and persists applicant details and optional public CV URL.

Phase 7 remaining:
- Event workforce management workflows.
- HR review/update/interview APIs and applicant status responses.

## Phase 8 — Notifications and reporting

- [~] In-app notifications and read/navigation state.
- [ ] Admissions, learning, business, events, and careers reports.
- [ ] Audit log viewing for authorized administrators.

The Notification schema exists. Delivery, read state, navigation, reports, and audit-log UI remain.

## Phase 9 — Hardening and release

- [~] Security and authorization tests.
- [ ] Workflow and concurrency tests.
- [ ] Responsive and accessibility checks.
- [~] Lint, type-check, build, and relevant test suites.
- [ ] Update setup and deployment documentation.

Validation state:
- `npx tsc --noEmit` passes.
- `npm test` passes 3 focused authentication tests.
- `npx next build --webpack` passes all compilation, type checking, static generation, and build trace collection.
- Database-backed public routes stream safely and do not require MongoDB for the shell build.
- No lint script is currently configured.

Known blockers and deferred work:
- No MongoDB URI or real data is supplied, so database workflows are unseeded and have not been exercised against a live instance.
- No super-admin seed credentials are supplied.
- Password reset and email verification flows remain deferred.
- Assignment/quiz, form submission, business request, event, notification, reporting, and interview workflows require further implementation.
- Live API and browser flow testing requires a running MongoDB instance and development seed.

Exact next task:
Complete the Admissions vertical slice first: dynamic form definition/submission server validation and the student/advisor/admin application workflow. This is the earliest incomplete operational phase after authentication and public discovery.

