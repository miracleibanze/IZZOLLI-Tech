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
