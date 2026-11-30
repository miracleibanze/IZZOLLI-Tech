import { z } from "zod";
import { INVITATION_SCOPES } from "@/models/invitation-code";
import { SERVICE_MEMBERSHIPS } from "@/models/user";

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
          (value) => (value === "" || value === undefined ? undefined : Number(value)),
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
