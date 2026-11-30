# IZZOLLI Tech — Product & Engineering Specification

> This document is the persistent source of truth for building the IZZOLLI Tech platform.
> Read it before making architectural or implementation decisions. Update the implementation
> checklist as work is completed. Do not silently remove requirements.

## 1. Product overview

IZZOLLI Tech is one integrated platform for:

1. University admissions assistance.
2. Professional training and online learning.
3. Business services and hiring requests.
4. Events workforce coordination.
5. Jobs and internship applications.
6. Administrative operations.

The product must feel like one coherent organization, not several unrelated applications sharing a login.

Existing references:
- Organization website: https://izzollirwanda.infinityfreeapp.com/
- Learning functionality reference: https://imboni-learn.vercel.app

Use the old IZZOLLI website only as an identity/content reference where accessible. Rebuild from scratch. Incorporate relevant IMBONI Learn functionality, excluding UI customization and rankings/leaderboards.

Do not invent company statistics, partnerships, testimonials, university requirements, prices, or contact details. Make editable content configurable when real information is not supplied.

## 2. Core technical decisions

- Next.js using the latest stable version available in the workspace.
- App Router, TypeScript strict mode, React, Tailwind CSS.
- Node.js runtime and Next.js Route Handlers for backend endpoints.
- MongoDB with Mongoose.
- Lucide React icons.
- React Hook Form and Zod for forms and validation.
- Server Components by default; Client Components only when interaction requires them.
- Use a maintainable service/model/route-handler separation.
- Do not add a separate Express server unless a concrete requirement justifies it.
- Do not add unnecessary dependencies.

### Authentication

Use secure server-side authentication with HTTP-only cookies. Never store access tokens, session IDs, or credentials in localStorage or sessionStorage.

Use password hashing (prefer Argon2id; bcrypt is acceptable if justified), secure random session identifiers, server-side session validation, expiration, revocation, and logout invalidation. Configure cookies with HttpOnly, Secure in production, appropriate SameSite policy, Path=/, and sensible expiry.

Protect every private page and API route on the server. Do not rely on hiding frontend controls as authorization.

### File storage: deliberately excluded from the MVP

Do not implement a file storage provider, cloud bucket, upload service, signed URLs, file-management service, or local upload directory in the MVP. This is an intentional scope and cost decision.

Instead:
- Course PDFs and learning resources are added by admins as external HTTPS links.
- Where a document is required from a student, initially show the requirement and let the student mark it as provided outside the platform, with an optional text note or external link. An advisor/admin verifies it manually.
- CVs and job application documents are not uploaded in the MVP. Applicants can provide a public document link or submit the application and arrange document delivery through the displayed official contact channel.
- Assignment file attachments are excluded initially. Use text answers and external resource links.
- Business supporting documents are excluded initially.
- Validate external links and only render safe HTTP/HTTPS URLs.
- Clearly label link-based document handling as an MVP limitation. Do not pretend a file was uploaded or securely stored.

Keep the data model extensible so proper private file storage can be added in a later phase without redesigning admissions, learning, or recruitment.

## 3. User types and account model

Use one identity/authentication system. A user can have more than one service profile or membership.

Main user categories:
- Public visitor.
- Student (admissions, training, or both).
- Administrator/staff with one or more roles and permissions.
- Business account user.
- Job applicant (may apply without creating an account).

A student must not need separate accounts for admissions and training.

A business account is separate from student enrollment and does not require a student invitation code.

Job applications do not require an invitation code.

## 4. Roles and permissions

Implement role-based access control plus granular permissions. Suggested roles:

- SUPER_ADMIN
- GENERAL_ADMIN
- ADMISSIONS_ADMIN
- ADMISSIONS_ADVISOR
- ACADEMIC_ADMIN
- LECTURER
- FINANCE_ADMIN
- BUSINESS_ADMIN
- EVENTS_ADMIN
- HR_ADMIN
- SUPPORT_ADMIN

Create a central permission registry. Example permissions:

- users.read, users.update
- admins.create, admins.manage
- universities.create, universities.update
- applications.read, applications.assign, applications.review, applications.update
- forms.create, forms.publish
- courses.create, courses.update
- assignments.create, submissions.review, submissions.grade
- payments.verify
- businesses.manage, meetings.manage
- events.manage, volunteers.manage
- jobs.manage, jobApplications.review
- reports.read, settings.manage

SUPER_ADMIN can manage staff, roles, permissions, and system configuration. Other roles receive only the permissions required for their work. Prevent users from granting themselves privileges. Enforce all permissions server-side and verify record ownership.

Create audit logs for sensitive administrative actions: actor, action, target type/ID, timestamp, and relevant before/after values. Ordinary admins must not be able to alter audit history.

## 5. Registration and invitation codes

Student registration is a multi-step wizard with a progress indicator, back/next controls, validation, and saved draft progress where practical.

Suggested steps:
1. Account details: full name, email, phone, password.
2. Personal details: collect only necessary information.
3. Education background: education level, school, graduation year, qualifications/results.
4. Service selection: admissions, professional training, or both.
5. Service-specific interests: preferred study destination/field/universities and/or training course/experience/goals.
6. Invitation code.
7. Review, policy acceptance, and submission.

Do not ask irrelevant questions. Avoid collecting sensitive personal data without an operational need.

Student accounts require a valid invitation code generated by an authorized admin. Codes must be cryptographically random, unique, stored securely (prefer hashed), scoped to a service/course where appropriate, expiring, revocable, and have configurable usage limits. Enforce usage atomically to prevent concurrent reuse. Never expose valid codes publicly.

Job applicants can apply without an invitation code. Business registration is independent of student codes.

## 6. Routing and dashboard redirection

Unauthenticated visitors opening `/` see the public landing page.

Authenticated users opening `/` are redirected server-side to their appropriate dashboard:
- Student: unified student dashboard, with admissions and/or learning modules according to memberships.
- Business user: business dashboard.
- Staff/admin: dashboard filtered by permissions.

If a user has multiple service memberships, show a unified dashboard and service navigation. Provide a deliberate public-site route such as `/home` for authenticated users who want to view public pages. Avoid redirect loops. Logout invalidates the server session and clears the cookie.

## 7. Public website

Public pages:
- Home
- About
- Services
- University admissions
- University directory and details
- Course catalog and course details
- Business services
- Events services
- Careers/jobs
- Contact
- Login/register

Landing page sections:
- Hero with clear explanation and calls to action.
- University admissions assistance.
- Professional training.
- Business services.
- Events workforce support.
- Careers.
- About/how it works.
- Featured universities and courses (only real/admin-entered data).
- Contact and footer.

Use concise, credible language. Do not invent claims or testimonials.

### Public university discovery

Visitors can browse without an account. University records may include:
- Name, country, location, logo/image URL, description, official website.
- Programs, study levels, verified admission requirements.
- Application cycle and deadline.
- Tuition/scholarship information only where verified and entered by admins.
- Whether IZZOLLI assistance is available.

Support search and filters by country, level, field, scholarship availability, and deadline. University details must distinguish official university information from IZZOLLI assistance information. Never fabricate admission requirements.

### Public course discovery

Visitors can browse courses and see:
- Title, description, category, learning objectives, prerequisites.
- Duration, difficulty, lecturer, capacity.
- Curriculum overview.
- Available plans and prices entered by admins.
- Enrollment availability.

## 8. University admissions module

A student can request assistance for multiple universities. Each university application is a separate record with:
- Student, university, program, study level, application cycle.
- Assigned advisor.
- Internal assistance status.
- University-reported status (separate field).
- Deadline, forms, document requirements, notes, status history.

Suggested assistance statuses:
REQUESTED, UNDER_REVIEW, INFORMATION_REQUIRED, DOCUMENTS_REQUIRED, READY_FOR_SUBMISSION, SUBMITTED, FOLLOW_UP, COMPLETED, WITHDRAWN.

University-reported outcomes may include UNKNOWN, UNDER_REVIEW, INTERVIEW, OFFER, CONDITIONAL_OFFER, REJECTED. Never imply IZZOLLI can verify a university decision unless the evidence has been provided and reviewed.

Student dashboard:
- Applications and selected universities.
- Progress and status history.
- Assigned advisor and instructions.
- Required forms and information.
- Document checklist (link/manual verification only in MVP).
- Deadlines and notifications.

Admin/advisor:
- Manage universities/programs/cycles.
- Review assistance requests.
- Assign advisors.
- Create/assign forms.
- Review form submissions.
- Request corrections or missing information.
- Update statuses and leave internal notes.
- View advisor workload.

### Dynamic forms

Build a reusable form builder for admissions and other operational use. Support:
- Short text, long text, email, phone, number, date.
- Select, radio, checkbox, multi-select, yes/no.
- URL and informational section/description.
- Required/optional, label, description, placeholder, options, order, validation rules.

Store form definitions separately from submissions. Version forms. Every submission must retain the exact form version/schema used. Students can save drafts, submit, and respond to correction requests. Validate server-side from the stored schema.

For MVP, do not add file-upload fields. Use document checklist records and external links instead.

## 9. Professional learning module

Admins can create courses without code changes. Example courses include web development, graphic design, UI/UX, programming, digital marketing, and data analysis.

Course hierarchy:
Course → Modules → Lessons.

Course fields:
- Title, slug, summary, detailed description.
- Category, objectives, prerequisites.
- Duration, difficulty, capacity, status.
- Lecturer(s).
- Plans/pricing.
- Curriculum and external learning resource links.

Lessons support text content, external HTTPS links, and PDF links entered by admins. Do not upload PDFs in the MVP. Make links clearly identifiable and open safely.

A student can enroll in multiple courses. Each enrollment is independent and records student, course, plan, status, payment status, dates, lecturer, and progress. Prevent duplicate active enrollment unless an authorized admin permits it.

Student learning dashboard:
- Enrolled courses and progress.
- Continue learning.
- Modules and lessons.
- Assignments and quizzes.
- Announcements.
- Feedback and grades.
- Payment/enrollment status.

Track lesson completion on the server. Calculate progress from defined learning activities; students must not be able to arbitrarily set progress to 100%.

### Assignments

Admins/lecturers can create assignments with title, instructions, course/module, open/due dates, total marks, passing marks, publication status, and questions.

Question types:
- Short answer
- Long answer
- Multiple choice
- Multiple select
- True/false

Students can view, draft, answer, and submit assignments. MVP submissions are text-based; no file attachments. Enforce deadlines and late-submission rules on the server.

Lecturers can review answers, assign marks per question, add feedback, save grading drafts, publish grades, and return work for correction where permitted. Students only see published grades. Keep grading history.

### Quizzes

Support multiple-choice, multiple-select, true/false, and short-answer questions. Settings include duration, opening/closing times, attempts, passing score, total marks, and optional randomized question order. Automatically grade objective questions; manually grade short answers where needed. Enforce timing and attempt limits server-side. Do not expose correct answers before results are released.

### Announcements

Admins/lecturers can target all users, training students, a specific course, module, or selected group. Include title, body, author, publish/expiry dates, and read/unread state. Implement in-app notifications.

### Progress

Track lessons completed, assignments submitted, quizzes attempted, published grades, and course completion. Provide lecturer reports for assigned courses. Do not implement rankings or leaderboards.

## 10. Course plans, subscriptions and payments

Separate Course, SubscriptionPlan, Enrollment, and Payment records.

Plans and prices are configurable per course. Example plan concepts:
- Standard: learning materials and standard support.
- Guided: more lecturer interaction and feedback.
- Personalized: more direct individual guidance.

These are examples only. Admins define actual prices, benefits, billing periods, and availability.

Support one-time and recurring plan definitions, but do not claim automated recurring billing unless a payment provider is integrated.

MVP payment flow is manual:
1. Student selects course and plan.
2. Display course, plan, price, billing period, included benefits, and official admin payment contacts/instructions.
3. Student submits payment method, amount, transaction reference, and date (no payment evidence upload).
4. Finance admin reviews and marks VERIFIED or REJECTED with a note.
5. Enrollment activates only after verification or an explicitly audited admin exception.

Payment statuses: PENDING, UNDER_REVIEW, VERIFIED, REJECTED, REFUNDED, CANCELLED. Never let a client set payment status. Do not fake gateway processing. Keep the module ready for future gateway integration.

## 11. Business portal

Business registration is independent of student invitation codes.

Business profile:
- Business name, email, phone, category, country/location, website, description, contact person, logo URL (optional).

Business dashboard:
- Overview and profile.
- Service requests.
- Meeting requests.
- Hiring requests.
- Status tracking.
- Notifications and communication.

Businesses can:
- Submit organization details.
- Request IZZOLLI meetings.
- Request professional/technology services.
- Request to hire trained professionals.
- Track requests and receive responses.

Hiring request fields: role, description, skills, number required, experience level, start date, duration, budget if provided, location/remote preference.

Meeting request fields: purpose, preferred date/time, online/physical format, notes. Admins approve, reject, or reschedule. Prevent overlapping confirmed bookings. A request is not confirmed until approved.

## 12. Events workforce support

IZZOLLI supports event organizers with people and coordination, not equipment or instruments.

Services include volunteers, ushers, registration workers, event assistants, preparation support, workforce scheduling, and procurement coordination related to event workers.

Admins create events with name, description, organizer, date, location, category, expected attendance, workforce needs, volunteer requirements, registration deadline, tasks, and status.

Support event assistance requests, volunteer applications, worker records, event assignments, roles, availability, shifts, attendance, and task completion. Organizers can submit requests and track progress. Do not build equipment rental or instrument supply functionality.

## 13. Careers and recruitment

Public visitors can browse jobs and internships and apply without an account or invitation code.

Job fields: title, department, description, responsibilities, qualifications, skills, deadline, employment type, location, status.

Application fields: applicant details, education, experience, CV/public document URL (optional), cover letter, and answers to admin-defined questions. Do not upload CVs in the MVP.

HR tools: view applications, review details and links, add internal notes, shortlist, reject, schedule interviews, and update status.

Statuses: RECEIVED, UNDER_REVIEW, SHORTLISTED, INTERVIEW, ACCEPTED, REJECTED, WITHDRAWN.

## 14. Notifications and messaging

Implement in-app notifications first. Generate them for application updates, missing information, deadlines, assignments, quiz availability, grades, announcements, payment verification, enrollment, meetings, business requests, event assignments, and recruitment updates.

Notification fields: recipient, title, message, related resource, read state, created date.

Support mark-as-read and navigation to the related record. Email notifications are a later integration; do not claim emails are sent without a configured provider.

For MVP communication, provide contextual notes/comments or request updates where useful. Avoid building a complex real-time chat system unless time permits after core workflows.

## 15. UI and design system

Visual direction: minimal, premium, professional, mobile-first, inspired by the clarity and interaction discipline of modern iPhone interfaces without copying Apple's UI.

Light mode only. No dark mode or theme switcher.

Suggested palette:
- Primary blue: #155EEF
- Dark blue: #123B75
- Light blue: #EFF6FF
- Secondary blue: #3B82F6
- Orange accent: #F59E0B
- Light orange: #FFF7ED
- White: #FFFFFF
- Secondary background: #F8FAFC
- Primary text: #0F172A
- Secondary text: #64748B
- Border: #E2E8F0

Use blue consistently for primary actions and orange sparingly for accents. Maintain accessible contrast.

Typography: Geist or Inter. Use consistent hierarchy, spacing, radii, borders, and shadows. Avoid clutter, excessive gradients, oversized headings, and decorative animation.

Use Lucide icons, not emoji as interface icons.

Public navigation:
Home, About, Services, Admissions, Courses, Business, Events, Careers, Contact, Login, Get Started.

Dashboard layouts:
- Desktop: sidebar + top bar.
- Mobile: compact header, drawer/collapsible navigation, touch-friendly controls; bottom navigation only where it improves usability.
- Students using both admissions and training receive one account and a service switcher/unified navigation.
- Admin navigation is filtered by permissions.

Create reusable components for buttons, fields, cards, tables, badges, dialogs, drawers, dropdowns, tabs, breadcrumbs, progress, skeletons, empty states, alerts, toasts, confirmation dialogs, pagination, and responsive navigation.

Respect reduced-motion preferences.

## 16. Loading, error and empty states

Implement:
- Global loading and route loading.
- `loading.tsx` at suitable route segments.
- Skeletons that resemble final content.
- Component-level loading states.
- Global and route-specific error boundaries.
- Not-found page.
- Forbidden and unauthorized states.
- Empty states.
- Validation and network errors.
- Success feedback.

Use understandable messages. Never expose stack traces, secrets, raw database errors, or internal implementation details. Use appropriate HTTP codes (400, 401, 403, 404, 409, 422, 429, 500).

Use a consistent API response structure.

## 17. Database design

Design the data model before implementing workflows. Use Mongoose models with timestamps, indexes, validation, references, pagination, and careful deletion policies.

Suggested entities (combine/embedd where appropriate; do not create needless collections):

Identity:
- User, Session, Role, Permission, InvitationCode, PasswordResetToken, EmailVerificationToken, AuditLog.

Admissions:
- University, UniversityProgram, AdmissionCycle, AdmissionApplication, ApplicationForm, FormSubmission, ApplicationDocumentChecklist, AdvisorAssignment, ApplicationStatusHistory.

Learning:
- Course, CourseCategory, CourseModule, Lesson, Enrollment, SubscriptionPlan, Payment, Assignment, AssignmentQuestion, AssignmentSubmission, Quiz, QuizQuestion, QuizAttempt, Grade, Announcement, LessonProgress.

Business:
- Business, BusinessRequest, Meeting, HiringRequest.

Events:
- Event, EventRequest, VolunteerApplication, EventWorkerAssignment, EventTask.

Careers:
- Job, JobApplication, Interview.

Platform:
- Notification, DynamicForm, DynamicFormSubmission, SystemSetting.

Do not create a FileAsset/upload model for the MVP. Store external resource URLs and document checklist metadata only.

Use a centralized MongoDB connection utility that survives Next.js development hot reloads. Use transactions for critical multi-document operations where supported. Avoid N+1 queries and unbounded collection reads.

## 18. Security

Security is mandatory:
- Password hashing.
- HTTP-only session cookies.
- Server-side authentication and authorization.
- Role and permission checks on every protected operation.
- Resource ownership checks.
- Zod validation.
- Rate limiting on login, password reset, code validation, and other sensitive endpoints.
- Secure password reset and email verification architecture.
- Session revocation.
- CSRF protection appropriate to cookie authentication.
- Safe database queries and mass-assignment protection.
- Environment secrets never committed.
- Audit logging.
- Safe external URL validation.

Never trust user-submitted roles, permissions, user IDs, payment status, grades, ownership, or enrollment status. Derive sensitive values from the authenticated session and authorized database records.

A student cannot view another student's records, alter grades, verify their own payment, access unearned course content, or modify deadlines. Lecturers only access assigned courses unless separately authorized. Businesses only access their own records.

## 19. Reporting

Build reports from actual database records:
- Admissions: applications by status/university/country, deadlines, advisor workload.
- Training: active enrollments, completion, submissions, pending grading, payment status.
- Business: businesses, service requests, meetings, hiring requests.
- Events: upcoming events, volunteer applications, assigned workforce, task progress.
- Careers: applications, shortlists, interviews, outcomes.

Do not show fabricated metrics. Use charts only when useful.

## 20. Performance and accessibility

- Mobile-first responsive design.
- Server rendering where useful.
- Avoid unnecessary client JavaScript.
- Paginate large datasets.
- Optimize queries and indexes.
- Avoid repeated fetches.
- Cache only safe public data; never publicly cache private user responses.
- Lazy-load suitable content.
- Accessible semantic HTML and keyboard interaction.
- Clear focus states and labels.
- Respect reduced motion.
- Test common mobile, tablet, laptop, and desktop widths.

## 21. Suggested project structure

Adapt as needed, but preserve separation of concerns:

```text
src/
  app/
    (public)/
    (auth)/
    (dashboard)/
    api/
    layout.tsx
    loading.tsx
    error.tsx
    not-found.tsx
  components/
    ui/
    layout/
    navigation/
    forms/
    dashboards/
    admissions/
    learning/
    business/
    events/
    shared/
  lib/
    mongodb.ts
    auth/
    permissions/
    validations/
    utils/
  models/
  services/
  types/
  config/
```

Responsibilities:
- Models: database definitions.
- Services: business logic.
- Route handlers: HTTP operations.
- Validations: request schemas.
- Permissions: authorization.
- Components: presentation.
- Types: shared TypeScript definitions.

Keep files focused. Avoid huge components and route handlers containing unrelated business logic.

## 22. Environment and integrations

Create `.env.example` with only variables actually used, such as:
- MONGODB_URI
- AUTH_SECRET
- APP_URL
- EMAIL_PROVIDER / EMAIL_API_KEY only if email is implemented
- Other integration variables only when a real integration is added.

Never commit real secrets. Provide setup documentation. Clearly identify integrations requiring credentials. Do not fake external services.

## 23. Implementation phases

Complete each phase in a working state before proceeding. Maintain `IMPLEMENTATION_PLAN.md` and check off completed work.

### Phase 1 — Foundation
- Inspect workspace and existing files.
- Confirm Next.js/TypeScript/Tailwind setup.
- Establish design tokens and reusable UI.
- MongoDB/Mongoose connection.
- Project structure.
- Layouts, loading/error/not-found boundaries.
- Environment example and README.

### Phase 2 — Authentication and permissions
- User and session models.
- Password hashing and secure sessions.
- Login, logout, registration.
- Invitation code generation and redemption.
- Roles and permission registry.
- Protected routes and API authorization.
- Dashboard redirects.
- Seed super-admin securely for local development only.

### Phase 3 — Public website
- Landing page and service pages.
- Public university directory and detail pages.
- Public course catalog and detail pages.
- Business, events, careers, contact pages.

### Phase 4 — Admissions
- University/program/cycle management.
- Student applications.
- Advisor assignment.
- Dynamic form builder and versioning.
- Form submissions.
- Document checklist using manual/external-link process.
- Student and admin workflows.

### Phase 5 — Learning
- Courses/modules/lessons.
- External PDF/resource links.
- Enrollment and course plans.
- Manual payment records and verification.
- Assignments and text submissions.
- Quizzes and attempts.
- Grading and feedback.
- Announcements and progress.

### Phase 6 — Business
- Business registration/profile.
- Service requests.
- Meeting requests and approval.
- Hiring requests.
- Business dashboard and admin workflow.

### Phase 7 — Events and careers
- Event requests and management.
- Volunteers/workers/assignments/tasks.
- Public jobs and applications.
- HR review and interviews.

### Phase 8 — Notifications and reporting
- In-app notifications.
- Reports and analytics.
- Audit log interface.

### Phase 9 — Hardening and release
- Security and permission tests.
- Workflow tests.
- Responsive checks.
- Performance review.
- Build, lint, type-check.
- Fix defects and update documentation.

## 24. Essential end-to-end workflows

The MVP is not complete until these work with real database persistence.

### Admissions
1. Visitor browses universities without signing in.
2. Student registers with valid invitation code.
3. Student completes profile.
4. Student requests assistance for one or more universities.
5. Admin reviews and assigns advisor.
6. Admin assigns required form(s).
7. Student completes and submits forms.
8. Student updates document checklist and provides external links/notes if required.
9. Advisor reviews and requests corrections.
10. Student sees progress and status history.

### Training
1. Visitor browses course and plans.
2. Student registers with valid code.
3. Student selects course and plan.
4. Student sees payment instructions and official contacts.
5. Student submits transaction details.
6. Finance admin verifies or rejects payment.
7. Authorized enrollment activates.
8. Student accesses modules, lessons, and PDF links.
9. Student completes lessons and assignments/quizzes.
10. Lecturer grades and publishes feedback.
11. Student sees results and progress.

### Business
1. Business registers independently.
2. Business completes profile.
3. Business submits service, meeting, or hiring request.
4. Admin reviews and responds.
5. Meeting is approved/rescheduled or request status updated.
6. Business tracks progress.

### Events
1. Organizer discovers services.
2. Organizer submits event support request.
3. Events admin reviews.
4. Workforce requirements are defined.
5. Volunteers/workers are assigned.
6. Tasks and progress are coordinated.

### Careers
1. Visitor browses a job.
2. Applicant applies without invitation code.
3. HR reviews application.
4. HR updates status and optionally schedules interview.
5. Applicant can receive an appropriate status update.

## 25. Testing

Use Vitest or Jest for unit tests, React Testing Library for components, and Playwright for end-to-end tests where practical.

Test at minimum:
- Invitation code validity, expiry, limits, and concurrent redemption.
- Login/session expiry/revocation.
- Role and permission enforcement.
- Record ownership and tenant/business isolation.
- Admissions status and form versioning.
- Enrollment and course access.
- Payment verification.
- Assignment submission/deadline/grading.
- Quiz timing and attempt limits.
- Meeting conflict prevention.
- Job applications without invitation codes.

Create development seed data for a super admin, representative staff roles, sample universities, courses, students, applications, assignments, businesses, and events. Keep seed data out of production and never use a publicly known default production password.

## 26. Definition of done

A feature is complete only when its UI, backend logic, database persistence, authorization, validation, and loading/error/success states work together.

The MVP must demonstrate:
- Public discovery without authentication.
- Secure login/logout and correct dashboard routing.
- Invitation-only student registration.
- Independent business registration.
- Job applications without invitation codes.
- Multiple admin roles and server-enforced permissions.
- University applications and progress tracking.
- Admin-created dynamic forms and student submissions.
- Course creation, multiple enrollments, lessons and external PDF links.
- Manual payment submission and verification.
- Assignments, quizzes, grading and feedback.
- Announcements and progress tracking.
- Business service, meeting and hiring requests.
- Event workforce coordination.
- Job listing and recruitment workflows.
- In-app notifications and audit logs.
- Responsive light-mode interface.
- Skeletons, empty states, errors and not-found pages.
- Passing production build, lint, type checks, and relevant tests.

## 27. Copilot working agreement

Before coding:
1. Inspect the workspace.
2. Identify existing project configuration and code.
3. Read this document completely.
4. Create/update `IMPLEMENTATION_PLAN.md`.
5. Create `DATABASE_SCHEMA.md` before implementing feature models.
6. Present a concise architecture and Phase 1 checklist.
7. Identify missing real-world information or external credentials; do not invent them.

During work:
- Implement one phase or coherent vertical slice at a time.
- Keep the application buildable.
- Connect UI to real route handlers and MongoDB.
- Enforce authorization in services/route handlers.
- Validate every input on the server.
- Run type checks, lint, tests, and builds regularly.
- Fix errors rather than suppressing them.
- Update the checklist and documentation.
- Do not rewrite working modules unnecessarily.
- Do not replace real functionality with mock data.
- Do not leave non-functional buttons.
- Do not claim completion because pages merely render.
- Do not silently omit requirements; record deferred items with reasons.

At the end of each phase report:
1. What was implemented.
2. Important files created/changed.
3. Models and API routes added.
4. Workflows that are functional.
5. Tests/checks run and results.
6. Known issues or deferred items.
7. Next phase.

If context or token limits interrupt work, stop at a stable point, update the implementation plan with exact progress and next steps, and resume by rereading this specification and plan.

**Begin now by inspecting the workspace, reading this specification, and preparing the architecture and Phase 1 checklist.**
