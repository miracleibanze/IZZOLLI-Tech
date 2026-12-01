import { z } from "zod";
import {
  INVITATION_SCOPES,
  SERVICE_MEMBERSHIPS,
} from "@/lib/auth/constants";

const emailSchema = z.string().trim().email().max(254).transform((email) => email.toLowerCase());
const passwordSchema = z.string().min(12).max(128);
const nameSchema = z.string().trim().min(2).max(140);
const phoneSchema = z.string().trim().max(32).optional();

export const studentRegistrationSchema = z
  .object({
    accountType: z.literal("STUDENT"),
    fullName: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    countryOfResidence: z.string().trim().max(120).optional(),
    password: passwordSchema,
    memberships: z.array(z.enum(SERVICE_MEMBERSHIPS)).min(1).max(2),
    education: z
      .object({
        level: z.string().trim().max(100).optional(),
        school: z.string().trim().max(180).optional(),
        graduationYear: z.preprocess(
          (value) =>
            value === "" ||
            value === undefined ||
            value === null ||
            (typeof value === "number" && Number.isNaN(value))
              ? undefined
              : Number(value),
          z.number().int().min(1900).max(2200).optional(),
        ),
        qualifications: z.string().trim().max(2000).optional(),
      })
      .strict()
      .optional(),
    interests: z
      .object({
        preferredDestination: z.string().trim().max(120).optional(),
        preferredField: z.string().trim().max(160).optional(),
        trainingGoals: z.string().trim().max(1000).optional(),
      })
      .strict()
      .optional(),
    invitationCode: z.string().trim().min(1).max(80),
    acceptedPolicies: z.boolean().refine((value) => value, {
      message: "Accept the terms and privacy notice to continue.",
    }),
  })
  .strict()
  .refine(
    (value) => new Set(value.memberships).size === value.memberships.length,
    { path: ["memberships"], message: "Choose each service only once." },
  );

export const businessRegistrationSchema = z
  .object({
    accountType: z.literal("BUSINESS"),
    fullName: nameSchema,
    email: emailSchema,
    phone: phoneSchema,
    password: passwordSchema,
    acceptedPolicies: z.boolean().refine((value) => value, {
      message: "Accept the terms and privacy notice to continue.",
    }),
  })
  .strict();

export const registrationSchema = z.discriminatedUnion("accountType", [
  studentRegistrationSchema,
  businessRegistrationSchema,
]);

export type RegistrationInput = z.infer<typeof registrationSchema>;

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

export const createInvitationSchema = z
  .object({
    scope: z.enum(INVITATION_SCOPES),
    maxUses: z.number().int().min(1).max(10000),
    expiresAt: z.coerce.date().refine((date) => date.getTime() > Date.now(), {
      message: "Expiry must be in the future.",
    }),
  })
  .strict();

export const updateUserRolesSchema = z
  .object({
    roleNames: z.array(z.string().trim().min(1).max(40)).min(1).max(11),
  })
  .strict()
  .refine((value) => new Set(value.roleNames).size === value.roleNames.length, {
    path: ["roleNames"],
    message: "Duplicate roles are not allowed.",
  });

export const createStaffUserSchema = z
  .object({
    fullName: nameSchema,
    email: emailSchema,
    roleNames: z.array(z.string().trim().min(1).max(40)).min(1).max(11),
  })
  .strict()
  .refine((value) => new Set(value.roleNames).size === value.roleNames.length, {
    path: ["roleNames"],
    message: "Duplicate roles are not allowed.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: passwordSchema,
  })
  .strict();

export const universityCreateSchema = z.object({
  name: z.string().trim().min(2).max(180),
  country: z.string().trim().min(2).max(120),
  location: z.string().trim().max(180).optional(),
  logoUrl: z.string().trim().url().max(2048).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional(),
  officialWebsiteUrl: z.string().trim().url().max(2048).optional().or(z.literal("")),
  assistanceAvailable: z.boolean().optional(),
  publicStatus: z.enum(["DRAFT", "PUBLISHED"]).optional(),
}).strict();

export const admissionApplicationSchema = z.object({
  universityId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  programId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  cycleId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  notes: z.string().trim().max(5000).optional(),
}).strict();

export const courseEnrollmentSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  planId: z.string().regex(/^[0-9a-fA-F]{24}$/),
}).strict();

export const manualPaymentSchema = z.object({
  enrollmentId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  method: z.string().trim().min(2).max(120),
  amount: z.number().finite().min(0),
  currency: z.string().trim().length(3).toUpperCase().optional(),
  transactionReference: z.string().trim().min(2).max(180),
  paidAt: z.coerce.date(),
}).strict();

export const jobApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional(),
  education: z.unknown().optional(),
  experience: z.unknown().optional(),
  publicDocumentUrl: z.string().trim().url().max(2048).optional().or(z.literal("")),
  coverLetter: z.string().trim().max(10000).optional(),
  answers: z.record(z.string(), z.unknown()).optional(),
}).strict();

export const businessProfileSchema = z.object({
  businessName: z.string().trim().min(2).max(180),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional(),
  category: z.string().trim().max(120).optional(),
  country: z.string().trim().max(120).optional(),
  location: z.string().trim().max(180).optional(),
  website: z.string().trim().url().max(2048).optional().or(z.literal("")),
  description: z.string().trim().max(5000).optional(),
  contactPerson: z.string().trim().max(140).optional(),
  logoUrl: z.string().trim().url().max(2048).optional().or(z.literal("")),
}).strict();

export const meetingRequestSchema = z.object({
  purpose: z.string().trim().min(3).max(1000),
  preferredStartAt: z.coerce.date(),
  format: z.enum(["ONLINE", "PHYSICAL"]),
  notes: z.string().trim().max(3000).optional(),
}).strict();

const dynamicFieldSchema = z.object({
  id: z.string().trim().min(1).max(100),
  type: z.enum([
    "SHORT_TEXT", "LONG_TEXT", "EMAIL", "PHONE", "NUMBER", "DATE",
    "SELECT", "RADIO", "CHECKBOX", "MULTI_SELECT", "YES_NO", "URL", "DESCRIPTION",
  ]),
  label: z.string().trim().min(1).max(180),
  description: z.string().trim().max(1000).optional(),
  placeholder: z.string().trim().max(300).optional(),
  required: z.boolean().optional(),
  options: z.array(z.string().trim().min(1).max(300)).max(100).optional(),
  order: z.number().int().min(0),
  validationRules: z.object({
    min: z.number().finite().optional(),
    max: z.number().finite().optional(),
    minLength: z.number().int().min(0).max(100000).optional(),
    maxLength: z.number().int().min(0).max(100000).optional(),
  }).strict().optional(),
}).strict();

export const dynamicFormSchema = z.object({
  name: z.string().trim().min(2).max(180),
  purpose: z.string().trim().min(2).max(180),
  scope: z.enum(["ADMISSIONS", "BUSINESS", "EVENTS", "CAREERS", "LEARNING"]),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  fields: z.array(dynamicFieldSchema).max(200),
}).strict();

export const dynamicSubmissionSchema = z.object({
  formId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  answers: z.record(z.string(), z.unknown()),
  submit: z.boolean().optional(),
}).strict();

export const admissionsStatusSchema = z.object({
  status: z.enum([
    "REQUESTED", "UNDER_REVIEW", "INFORMATION_REQUIRED", "DOCUMENTS_REQUIRED",
    "READY_FOR_SUBMISSION", "SUBMITTED", "FOLLOW_UP", "COMPLETED", "WITHDRAWN",
  ]),
  universityOutcome: z.enum([
    "UNKNOWN", "UNDER_REVIEW", "INTERVIEW", "OFFER", "CONDITIONAL_OFFER", "REJECTED",
  ]).optional(),
  note: z.string().trim().max(2000).optional(),
  assignedAdvisorId: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(),
  deadline: z.coerce.date().optional(),
}).strict();

export const documentChecklistSchema = z.object({
  label: z.string().trim().min(2).max(180),
  instructions: z.string().trim().max(2000).optional(),
}).strict();

export const documentUpdateSchema = z.object({
  externalUrl: z.string().trim().url().max(2048).optional().or(z.literal("")),
  providedNote: z.string().trim().max(2000).optional(),
}).strict();

export const documentReviewSchema = z.object({
  status: z.enum(["PROVIDED", "VERIFIED", "CORRECTION_REQUIRED"]),
  providedNote: z.string().trim().max(2000).optional(),
}).strict();

export const courseCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(180),
  summary: z.string().trim().min(3).max(1000),
  description: z.string().trim().min(3).max(10000),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
  duration: z.string().trim().max(100).optional(),
  capacity: z.number().int().min(1).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
}).strict();

export const assignmentCreateSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  title: z.string().trim().min(2).max(180),
  instructions: z.string().trim().min(3).max(10000),
  dueAt: z.coerce.date().optional(),
  totalMarks: z.number().finite().min(0),
  passingMarks: z.number().finite().min(0),
  questions: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
}).strict();

export const assignmentSubmissionSchema = z.object({
  answers: z.record(z.string(), z.unknown()),
}).strict();

export const assignmentGradeSchema = z.object({
  marks: z.number().finite().min(0),
  feedback: z.string().trim().max(5000).optional(),
  publish: z.boolean().optional(),
}).strict();

export const quizSubmissionSchema = z.object({
  attemptId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  answers: z.record(z.string(), z.unknown()),
}).strict();

export const businessRequestSchema = z.object({
  type: z.enum(["PROFESSIONAL_SERVICE", "TECHNOLOGY_SERVICE", "OTHER"]),
  details: z.record(z.string(), z.unknown()),
}).strict();

export const hiringRequestSchema = z.object({
  role: z.string().trim().min(2).max(180),
  description: z.string().trim().min(3).max(10000),
  skills: z.array(z.string().trim().min(1).max(120)).max(50).optional(),
  numberRequired: z.number().int().min(1).max(10000),
  experienceLevel: z.string().trim().max(120).optional(),
  startDate: z.coerce.date().optional(),
  duration: z.string().trim().max(120).optional(),
  budget: z.string().trim().max(180).optional(),
  locationPreference: z.string().trim().max(180).optional(),
}).strict();

export const eventCreateSchema = z.object({
  name: z.string().trim().min(2).max(180),
  description: z.string().trim().max(5000).optional(),
  organizer: z.string().trim().max(180).optional(),
  date: z.coerce.date(),
  location: z.string().trim().min(2).max(180),
  category: z.string().trim().max(120).optional(),
  expectedAttendance: z.number().int().min(0).optional(),
  registrationDeadline: z.coerce.date().optional(),
  status: z.enum(["DRAFT", "PLANNING", "PUBLISHED", "COMPLETED", "CANCELLED"]).optional(),
}).strict();

export const eventRequestSchema = z.object({
  organizerDetails: z.record(z.string(), z.unknown()),
  eventRequirements: z.record(z.string(), z.unknown()),
}).strict();

export const volunteerApplicationSchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(32).optional(),
  skills: z.array(z.string().trim().min(1).max(120)).max(50).optional(),
  availability: z.record(z.string(), z.unknown()).optional(),
}).strict();

export const jobCreateSchema = z.object({
  title: z.string().trim().min(2).max(180),
  department: z.string().trim().max(120).optional(),
  description: z.string().trim().min(3).max(10000),
  responsibilities: z.array(z.string().trim().min(1).max(500)).max(100).optional(),
  qualifications: z.array(z.string().trim().min(1).max(500)).max(100).optional(),
  skills: z.array(z.string().trim().min(1).max(120)).max(100).optional(),
  deadline: z.coerce.date(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"]),
  location: z.string().trim().max(180).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "CLOSED"]).optional(),
}).strict();

export const jobStatusSchema = z.object({
  status: z.enum(["RECEIVED", "UNDER_REVIEW", "SHORTLISTED", "INTERVIEW", "ACCEPTED", "REJECTED", "WITHDRAWN"]),
  note: z.string().trim().max(2000).optional(),
}).strict();

export const interviewCreateSchema = z.object({
  applicationId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  scheduledAt: z.coerce.date(),
  format: z.enum(["ONLINE", "PHYSICAL"]),
  locationOrLink: z.string().trim().min(2).max(2048),
  notes: z.string().trim().max(3000).optional(),
}).strict();

export const workerAssignmentSchema = z.object({
  workerUserId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  role: z.string().trim().min(2).max(120),
  shifts: z.array(z.record(z.string(), z.unknown())).max(100).optional(),
}).strict();

export const eventTaskSchema = z.object({
  title: z.string().trim().min(2).max(180),
  description: z.string().trim().max(3000).optional(),
  assigneeIds: z.array(z.string().regex(/^[0-9a-fA-F]{24}$/)).max(1000).optional(),
  dueAt: z.coerce.date().optional(),
}).strict();

export const quizCreateSchema = z.object({
  courseId: z.string().regex(/^[0-9a-fA-F]{24}$/),
  title: z.string().trim().min(2).max(180),
  opensAt: z.coerce.date().optional(),
  closesAt: z.coerce.date().optional(),
  durationMinutes: z.number().int().min(1).max(1440).optional(),
  attemptsAllowed: z.number().int().min(1).max(100),
  passingScore: z.number().min(0),
  totalMarks: z.number().min(0),
  randomize: z.boolean().optional(),
  releaseResults: z.boolean().optional(),
  published: z.boolean().optional(),
}).strict();

export const quizQuestionCreateSchema = z.object({
  type: z.enum(["SHORT_ANSWER", "MULTIPLE_CHOICE", "MULTIPLE_SELECT", "TRUE_FALSE"]),
  prompt: z.string().trim().min(2).max(3000),
  options: z.array(z.string().trim().min(1).max(300)).max(100).optional(),
  marks: z.number().finite().min(0),
  correctObjectiveAnswer: z.unknown().optional(),
  manualGradingRequired: z.boolean().optional(),
  order: z.number().int().min(0).optional(),
}).strict();

export const quizManualGradeSchema = z.object({
  manualScore: z.number().finite().min(0),
  publish: z.boolean().optional(),
  feedback: z.string().trim().max(5000).optional(),
}).strict();
