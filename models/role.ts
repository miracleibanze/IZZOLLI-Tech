import { model, models, Schema } from "mongoose";

export const ROLE_NAMES = [
  "SUPER_ADMIN",
  "GENERAL_ADMIN",
  "ADMISSIONS_ADMIN",
  "ADMISSIONS_ADVISOR",
  "ACADEMIC_ADMIN",
  "LECTURER",
  "FINANCE_ADMIN",
  "BUSINESS_ADMIN",
  "EVENTS_ADMIN",
  "HR_ADMIN",
  "SUPPORT_ADMIN",
] as const;

export type RoleName = (typeof ROLE_NAMES)[number];

const roleSchema = new Schema(
  {
    name: { type: String, enum: ROLE_NAMES, required: true, unique: true },
    permissions: { type: [String], required: true, default: [] },
    description: { type: String, required: true },
  },
  { timestamps: true, strict: "throw" },
);

export const Role = models.Role || model("Role", roleSchema);
