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

- [x] University, program, cycle, application, advisor, and status history models.
- [x] Dynamic form definitions/submissions with immutable schema versions.
- [x] Application lifecycle and server workflow actions.
- [x] External-link document checklist and manual verification.
- [x] Student and advisor/admin dashboards.

Phase 4 implemented so far:
- University and program records are modeled.
- Student admission application creation and ownership reads are implemented.
- Admin university creation and listing endpoints enforce granular permissions.
- Published university records are visible in public discovery.
- Dynamic form, submission, document checklist, and status history persistence structures exist.
- Admin/authorized staff can create and publish immutable admissions form versions.
- Published forms render for students and are validated from the exact stored schema.
- Student drafts/submissions, correction requests, document checklists, advisor assignment, status changes, and status history are connected.
- Admissions actions create audit entries and application-update notifications.

Phase 4 verification:
- Added focused tests for required fields and normalized dynamic answer validation.
- Student and admin Admissions routes compile under strict TypeScript.

## Phase 5 — Learning

- [x] Course hierarchy, plans, lesson progress, and enrollment models.
- [x] External lesson/PDF resource links.
- [x] Manual payment and finance verification.
- [x] Assignments/submissions/grading and quizzes/attempts.
- [x] Announcements and progress reports.

Phase 5 implemented so far:
- Course hierarchy, plans, enrollment, payment, assignment, quiz, grade, and lesson-progress schemas exist.
- Public published-course catalog/detail pages exist.
- Student enrollment and manual payment submission routes exist.
- Finance-admin payment verification activates or rejects enrollment server-side.
- Server-derived lesson progress and course percentage calculation exist.
- Server-enforced assignment and quiz attempt routes exist.
- Course modules and external-link lessons can be created through authorized APIs.
- Published grades are shown on the student dashboard.

Phase 5 remaining:
- Complete lecturer grading UI may submit grades through existing APIs.
- Quiz answer submission UI should display and submit the current attempt ID after start.

## Phase 6 — Business

- [x] Business profiles and independent registration.
- [x] Service, meeting, and hiring request workflows.
- [x] Meeting approval/rescheduling with overlap prevention.
- [x] Business dashboard and admin management.

Phase 6 implemented so far:
- Business, business request, meeting, and hiring request schemas exist.
- Business profile upsert/read and meeting-request APIs exist.
- Meeting requests reject past preferred times and reject exact confirmed-time conflicts.
- Business dashboard connects profile, service, meeting, and hiring workflows.
- Admin meeting review/reschedule API performs overlap checks and audit logging.

Phase 6 remaining:
- None for core MVP request workflows; remaining hardening is live database/concurrency validation.

## Phase 7 — Events and careers

- [x] Events, requests, volunteer applications, worker assignments, and tasks.
- [x] Public jobs and accountless applications.
- [x] HR review, interviews, and status updates.

Phase 7 implemented so far:
- Event, event request, volunteer, job, job application, and interview-ready schemas exist.
- Public job list/detail pages read only published, unexpired jobs.
- Accountless job application route validates and persists applicant details and optional public CV URL.
- Public event pages list published events and accept volunteer applications.
- Event workforce assignment and task APIs exist.
- Job detail pages include real accountless application forms.
- HR status/interview APIs exist.

Phase 7 remaining:
- Live database validation of worker, event, application, and interview workflows.

## Phase 8 — Notifications and reporting

- [x] In-app notifications and read/navigation state.
- [x] Admissions, learning, business, events, and careers reports.
- [x] Audit log viewing for authorized administrators.

The Notification schema and read API exist. Admissions and payment actions create notifications.
The report API and report dashboard calculate real counts and status aggregates.
Audit log records and an authorized SUPER_ADMIN/settings-manage audit log page exist.

## Phase 9 — Hardening and release

- [~] Security and authorization tests.
- [~] Workflow and concurrency tests.
- [ ] Responsive and accessibility checks.
- [x] TypeScript, unit tests, and constrained production build.
- [x] Update setup and deployment documentation.
- [x] Update setup and deployment documentation.

Validation state:
- `npx tsc --noEmit` passes.
- `npm test` passes focused authentication, Admissions, and Learning workflow tests.
- Earlier successful builds passed compilation, type checking, static generation, and build trace collection.
- The latest expanded build reaches successful compilation and TypeScript checking; Windows static-generation workers are then killed by an out-of-memory process.
- A final low-worker `next build --webpack` with `cpus: 1` succeeds compilation, type checking, static generation, and build trace collection.
- Strict TypeScript and 8 unit tests pass.
- Database-backed public routes stream safely and do not require MongoDB for the shell build.
- No dedicated ESLint configuration/dependency is present; strict TypeScript is the configured static check.

Known blockers and deferred work:
- No MongoDB URI or real data is supplied, so database workflows are unseeded and have not been exercised against a live instance.
- No super-admin seed credentials are supplied.
- Password reset and email verification flows remain deferred.
- Email delivery remains unavailable because no provider credentials are configured.
- Live workflow/concurrency testing requires a real MongoDB instance.
- Advanced browser accessibility and responsive checks require a live running server and browser pass.
- Live API and browser flow testing requires a running MongoDB instance and development seed.

Exact next task:
With MongoDB credentials available, run the seeded end-to-end workflow suite and live browser pass:
1. seed local super-admin and roles,
2. create and publish an admissions form and application,
3. verify Learning enrollment/payment/assignment/quiz workflows,
4. verify Business, Events, and Careers workflows,
5. run notification/read and report/audit checks.

