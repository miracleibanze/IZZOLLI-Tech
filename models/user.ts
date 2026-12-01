import { model, models, Schema, Types } from "mongoose";
import {
  ACCOUNT_STATUSES,
  ACCOUNT_TYPES,
  SERVICE_MEMBERSHIPS,
} from "@/lib/auth/constants";

export {
  ACCOUNT_STATUSES,
  ACCOUNT_TYPES,
  SERVICE_MEMBERSHIPS,
} from "@/lib/auth/constants";
export type ServiceMembership = (typeof SERVICE_MEMBERSHIPS)[number];

const educationSchema = new Schema(
  {
    level: { type: String, trim: true, maxlength: 100 },
    school: { type: String, trim: true, maxlength: 180 },
    graduationYear: { type: Number, min: 1900, max: 2200 },
    qualifications: { type: String, trim: true, maxlength: 2000 },
  },
  { _id: false, strict: "throw" },
);

const interestSchema = new Schema(
  {
    preferredDestination: { type: String, trim: true, maxlength: 120 },
    preferredField: { type: String, trim: true, maxlength: 160 },
    trainingGoals: { type: String, trim: true, maxlength: 1000 },
  },
  { _id: false, strict: "throw" },
);

const userSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 140 },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    phone: { type: String, trim: true, maxlength: 32 },
    countryOfResidence: { type: String, trim: true, maxlength: 120 },
    passwordHash: { type: String, required: true, select: false },
    accountType: { type: String, enum: ACCOUNT_TYPES, required: true },
    roles: {
      type: [{ type: Schema.Types.ObjectId, ref: "Role" }],
      default: [],
    },
    memberships: {
      type: [{ type: String, enum: SERVICE_MEMBERSHIPS }],
      default: [],
    },
    education: { type: educationSchema, default: undefined },
    interests: { type: interestSchema, default: undefined },
    status: { type: String, enum: ACCOUNT_STATUSES, default: "ACTIVE" },
    mustChangePassword: { type: Boolean, default: false },
    policyAcceptedAt: { type: Date },
    emailVerifiedAt: { type: Date },
    lastLoginAt: { type: Date },
  },
  { timestamps: true, strict: "throw" },
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ accountType: 1, status: 1 });
userSchema.index({ roles: 1 });

export type UserDocument = {
  _id: Types.ObjectId;
  fullName: string;
  email: string;
  phone?: string;
  passwordHash: string;
  accountType: (typeof ACCOUNT_TYPES)[number];
  roles: Types.ObjectId[];
  memberships: (typeof SERVICE_MEMBERSHIPS)[number][];
  status: (typeof ACCOUNT_STATUSES)[number];
  mustChangePassword: boolean;
  emailVerifiedAt?: Date;
  lastLoginAt?: Date;
};

export const User = models.User || model("User", userSchema);
