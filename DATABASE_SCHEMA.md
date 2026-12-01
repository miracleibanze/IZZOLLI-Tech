# IZZOLLI Tech MongoDB Schema

## Conventions

- Mongoose models use `ObjectId` references, timestamps, strict schemas, indexed fields, and pagination.
- Sensitive values such as invitation-code secrets and password-reset tokens are hashed before storage.
- Status changes retain history where operationally required.
- Sensitive fields are never accepted as client-controlled authorization or status values.
- The MVP does not define `FileAsset` or upload collections. External URLs are validated as HTTPS/HTTP links and document checklists store manual verification metadata.
- Critical multi-document operations use MongoDB transactions where the deployment supports them.

## Identity

### User

- `fullName`: String, required.
- `email`: String, required, lowercase, unique.
- `phone`: String, optional.
- `passwordHash`: String, select false.
- `accountType`: `STUDENT | BUSINESS | STAFF`.
- `memberships`: embedded or referenced service memberships.
- `profileStatus`: `INCOMPLETE | COMPLETE`.
- `status`: `ACTIVE | SUSPENDED | LOCKED`.
- `emailVerifiedAt`: Date.
- `lastLoginAt`: Date.
- timestamps.

Indexes: unique email; account type/status.

### Session

- `userId`: User.
- `sessionHash`: String, unique, select false.
- `expiresAt`: Date.
- `revokedAt`: Date.
- `ipAddress`, `userAgent`: optional audit metadata.
- timestamps.

Indexes: userId plus revokedAt; TTL-style expiration on expiresAt, if deployment configuration permits.

### Role

- `name`: unique uppercase enum-like name.
- `permissions`: Permission references.
- `description`: String.
- timestamps.

### Permission

- `key`: unique, e.g. `applications.review`.
- `description`: String.
- timestamps.

The permission keys and descriptions are defined by the central TypeScript
permission registry. The local development seed synchronizes those definitions
and built-in role assignments to MongoDB.

### InvitationCode

- `codeHash`: String, unique.
- `scope`: `ALL | ADMISSIONS | TRAINING | COURSE`.
- `courseId`: Course optional.
- `maxUses`: Number.
- `usedCount`: Number.
- `expiresAt`: Date.
- `revokedAt`: Date.
- `createdBy`: User.
- timestamps.

Index: codeHash unique; expiry/status compound.
Atomic redemption uses an update guarded by usedCount/maxUses, expiry, and revokedAt.

### PasswordResetToken / EmailVerificationToken

- `userId`: User.
- `tokenHash`: unique.
- `expiresAt`: Date.
- `usedAt`: Date.
- timestamps.

### AuditLog

- `actorId`: User.
- `action`: String.
- `targetType`: String.
- `targetId`: ObjectId.
- `before`: Mixed.
- `after`: Mixed.
- `metadata`: Mixed.
- timestamps.

Append-only application behavior; ordinary administrators cannot mutate records.

## Admissions

### University

- `name`, `country`, `location`, `logoUrl`, `description`, `officialWebsiteUrl`.
- `assistanceAvailable`, `programs` through UniversityProgram, `publicStatus`.
- timestamps.

### UniversityProgram

- `universityId`, `name`, `field`, `studyLevel`, `requirementsSummary`.
- `verifiedRequirements`: embedded array with source/review metadata.
- `tuitionInfo`, `scholarshipInfo`, `deadlineInfo`.
- timestamps.

Unverified or unentered information is omitted, never fabricated.

### AdmissionCycle

- `universityId`, `name`, `startDate`, `deadline`, `status`.
- timestamps.

### AdmissionApplication

- `studentId`, `universityId`, `programId`, `cycleId`, `assignedAdvisorId`.
- `assistanceStatus`, `universityOutcome`.
- `deadline`, `notes`, `statusHistory`.
- timestamps.

Unique compound index: student/university/program/cycle to prevent accidental duplicate assistance requests unless explicitly permitted.

### ApplicationForm / DynamicForm

- `name`, `purpose`, `scope`, `status`, `version`, `fields`.
- Fields preserve type, label, description, placeholder, options, required state, order, and validation rules.
- Published definitions are immutable; corrections require a new version.

### FormSubmission / DynamicFormSubmission

- `formId`, `formVersion`, `studentId`, `contextType`, `contextId`, `answers`, `status`, `submittedAt`.
- Exact submitted schema snapshot is retained.

### ApplicationDocumentChecklist

- `applicationId`, `label`, `instructions`, `externalUrl`, `providedNote`, `status`, `reviewedBy`, `reviewedAt`.
- timestamps.

### AdvisorAssignment

- `applicationId`, `advisorId`, `assignedBy`, `assignedAt`, `active`.

### ApplicationStatusHistory

- `applicationId`, `fromStatus`, `toStatus`, `changedBy`, `note`, `createdAt`.

## Learning

### CourseCategory

- `name`, `slug`, `description`, `status`.

### Course

- `title`, `slug`, `summary`, `description`, `categoryId`, `objectives`, `prerequisites`, `duration`, `difficulty`, `capacity`, `status`, `lecturerIds`, `externalResourceLinks`.
- timestamps.

### SubscriptionPlan

- `courseId`, `name`, `price`, `currency`, `billingPeriod`, `billingType`, `benefits`, `available`.

### CourseModule / Lesson

- Module: courseId, title, description, order, status.
- Lesson: moduleId, title, summary, textContent, externalResourceLinks, order, published.

### Enrollment

- `studentId`, `courseId`, `planId`, `status`, `paymentStatus`, `lecturerId`, `dates`, `progress`.

Unique compound student/course/active guards prevent duplicate active enrollment.

### Payment

- `studentId`, `enrollmentId`, `courseId`, `planId`, `method`, `amount`, `transactionReference`, `paidAt`, `status`, `reviewNote`, `reviewedBy`, `reviewedAt`.

Client cannot set status or verification fields.

### Assignment

- `courseId`, `moduleId`, `title`, `instructions`, `questions`, `openAt`, `dueAt`, `totalMarks`, `passingMarks`, `published`.

### AssignmentSubmission

- `assignmentId`, `studentId`, `answers`, `draftStatus`, `submittedAt`, `late`, `gradeStatus`, `marks`, `feedback`, `returnedAt`.

### Quiz / QuizQuestion

- Quiz: settings, opening/closing times, duration, attempts, passing score, marks, randomize, releaseResults.
- Question: type, prompt, options, marks, correctObjectiveAnswer, manualGradingRequired.

Correct answers are only exposed after/according to result-release rules.

### QuizAttempt

- `quizId`, `studentId`, `answers`, `startedAt`, `submittedAt`, `expiresAt`, `objectiveScore`, `manualScore`, `status`.

### LessonProgress

- `studentId`, `lessonId`, `courseId`, `completedAt`.

Unique student/lesson index.

### Grade

- `studentId`, `courseId`, `sourceType`, `sourceId`, `marks`, `feedback`, `publishedAt`, `gradingHistory`.

### Announcement

- `title`, `body`, `authorId`, `targets`, `publishAt`, `expiresAt`, `readBy`.

## Business

### Business

- `ownerUserId`, profile fields, category, website, logoUrl, status.

### BusinessRequest

- `businessId`, `type`, `details`, `status`, `responses`, `createdBy`.

### Meeting

- `businessId`, `purpose`, `preferredStartAt`, `format`, `notes`, `confirmedStartAt`, `status`, `overlapKey`.

### HiringRequest

- `businessId`, `role`, `description`, `skills`, `numberRequired`, `experienceLevel`, `startDate`, `duration`, `budget`, `locationPreference`, `status`.

## Events

### Event

- `name`, `description`, `organizer`, `date`, `location`, `category`, `expectedAttendance`, `workforceNeeds`, `registrationDeadline`, `tasks`, `status`.

### EventRequest

- `organizerDetails`, `eventRequirements`, `status`, `responses`, `createdBy`.

### VolunteerApplication

- `eventId`, `applicantDetails`, `skills`, `availability`, `status`.

### EventWorkerAssignment

- `eventId`, `workerUserId`, `role`, `shifts`, `attendance`, `status`, `assignedBy`.

### EventTask

- `eventId`, `title`, `description`, `assignees`, `dueAt`, `status`, `completionNote`.

## Careers

### Job

- `title`, `department`, `description`, `responsibilities`, `qualifications`, `skills`, `deadline`, `employmentType`, `location`, `status`.

### JobApplication

- `jobId`, `applicantDetails`, `education`, `experience`, `publicDocumentUrl`, `coverLetter`, `answers`, `status`, `statusHistory`, `internalNotes`.

`JobApplication` does not require a User or InvitationCode.

### Interview

- `applicationId`, `scheduledAt`, `format`, `locationOrLink`, `interviewers`, `status`, `notes`.

## Platform

### Notification

- `recipientId`, `title`, `message`, `resourceType`, `resourceId`, `readAt`, `createdAt`.

Indexes: recipient/readAt, recipient/createdAt.

### SystemSetting

- `key`, `value`, `updatedBy`, timestamps.

