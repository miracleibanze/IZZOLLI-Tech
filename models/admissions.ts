import { model, models, Schema, Types } from "mongoose";

const universitySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  country: { type: String, required: true, trim: true, maxlength: 120 },
  location: { type: String, trim: true, maxlength: 180 },
  logoUrl: { type: String, trim: true, maxlength: 2048 },
  description: { type: String, trim: true, maxlength: 5000 },
  officialWebsiteUrl: { type: String, trim: true, maxlength: 2048 },
  assistanceAvailable: { type: Boolean, default: true },
  publicStatus: { type: String, enum: ["DRAFT", "PUBLISHED"], default: "DRAFT" },
}, { timestamps: true, strict: "throw" });
universitySchema.index({ country: 1, publicStatus: 1 });

const programSchema = new Schema({
  universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  field: { type: String, required: true, trim: true, maxlength: 120 },
  studyLevel: { type: String, required: true, enum: ["CERTIFICATE", "DIPLOMA", "BACHELORS", "MASTERS", "PHD"] },
  verifiedRequirements: { type: [new Schema({
    label: { type: String, required: true },
    sourceUrl: { type: String, maxlength: 2048 },
    reviewedAt: Date,
  }, { _id: false, strict: "throw" })], default: [] },
  tuitionInfo: { type: String, maxlength: 2000 },
  scholarshipInfo: { type: String, maxlength: 2000 },
  deadlineInfo: { type: String, maxlength: 1000 },
}, { timestamps: true, strict: "throw" });

const cycleSchema = new Schema({
  universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  startDate: Date,
  deadline: Date,
  status: { type: String, enum: ["UPCOMING", "OPEN", "CLOSED"], default: "UPCOMING" },
}, { timestamps: true, strict: "throw" });

const statusHistorySchema = new Schema({
  fromStatus: String,
  toStatus: { type: String, required: true },
  changedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  note: { type: String, maxlength: 2000 },
}, { timestamps: true, strict: "throw" });

const applicationSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  universityId: { type: Schema.Types.ObjectId, ref: "University", required: true, index: true },
  programId: { type: Schema.Types.ObjectId, ref: "UniversityProgram", required: true },
  cycleId: { type: Schema.Types.ObjectId, ref: "AdmissionCycle" },
  assignedAdvisorId: { type: Schema.Types.ObjectId, ref: "User" },
  assistanceStatus: {
    type: String,
    enum: ["REQUESTED", "UNDER_REVIEW", "INFORMATION_REQUIRED", "DOCUMENTS_REQUIRED", "READY_FOR_SUBMISSION", "SUBMITTED", "FOLLOW_UP", "COMPLETED", "WITHDRAWN"],
    default: "REQUESTED",
  },
  universityOutcome: {
    type: String,
    enum: ["UNKNOWN", "UNDER_REVIEW", "INTERVIEW", "OFFER", "CONDITIONAL_OFFER", "REJECTED"],
    default: "UNKNOWN",
  },
  deadline: Date,
  notes: { type: String, maxlength: 5000 },
  statusHistory: { type: [statusHistorySchema], default: [] },
}, { timestamps: true, strict: "throw" });
applicationSchema.index(
  { studentId: 1, universityId: 1, programId: 1, cycleId: 1 },
  { unique: true, sparse: true },
);

const dynamicFieldSchema = new Schema({
  id: { type: String, required: true },
  type: { type: String, enum: ["SHORT_TEXT", "LONG_TEXT", "EMAIL", "PHONE", "NUMBER", "DATE", "SELECT", "RADIO", "CHECKBOX", "MULTI_SELECT", "YES_NO", "URL", "DESCRIPTION"], required: true },
  label: { type: String, required: true, maxlength: 180 },
  description: { type: String, maxlength: 1000 },
  placeholder: { type: String, maxlength: 300 },
  required: { type: Boolean, default: false },
  options: { type: [String], default: [] },
  order: { type: Number, required: true },
  validationRules: { type: Schema.Types.Mixed },
}, { _id: false, strict: "throw" });

const dynamicFormSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 180 },
  purpose: { type: String, required: true, trim: true, maxlength: 180 },
  scope: { type: String, enum: ["ADMISSIONS", "BUSINESS", "EVENTS", "CAREERS", "LEARNING"], required: true },
  status: { type: String, enum: ["DRAFT", "PUBLISHED", "ARCHIVED"], default: "DRAFT" },
  version: { type: Number, required: true, min: 1 },
  fields: { type: [dynamicFieldSchema], default: [] },
}, { timestamps: true, strict: "throw" });
dynamicFormSchema.index({ scope: 1, status: 1, version: -1 });

const formSubmissionSchema = new Schema({
  formId: { type: Schema.Types.ObjectId, ref: "DynamicForm", required: true, index: true },
  formVersion: { type: Number, required: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  contextType: { type: String, required: true },
  contextId: { type: Schema.Types.ObjectId, required: true },
  exactSchemaSnapshot: { type: [dynamicFieldSchema], required: true },
  answers: { type: Schema.Types.Mixed, required: true },
  status: { type: String, enum: ["DRAFT", "SUBMITTED", "CORRECTION_REQUESTED"], default: "DRAFT" },
  submittedAt: Date,
}, { timestamps: true, strict: "throw" });

const documentChecklistSchema = new Schema({
  applicationId: { type: Schema.Types.ObjectId, ref: "AdmissionApplication", required: true, index: true },
  label: { type: String, required: true, maxlength: 180 },
  instructions: { type: String, maxlength: 2000 },
  externalUrl: { type: String, maxlength: 2048 },
  providedNote: { type: String, maxlength: 2000 },
  status: { type: String, enum: ["REQUIRED", "PROVIDED", "VERIFIED", "CORRECTION_REQUIRED"], default: "REQUIRED" },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  reviewedAt: Date,
}, { timestamps: true, strict: "throw" });

export const University = models.University || model("University", universitySchema);
export const UniversityProgram = models.UniversityProgram || model("UniversityProgram", programSchema);
export const AdmissionCycle = models.AdmissionCycle || model("AdmissionCycle", cycleSchema);
export const AdmissionApplication = models.AdmissionApplication || model("AdmissionApplication", applicationSchema);
export const DynamicForm = models.DynamicForm || model("DynamicForm", dynamicFormSchema);
export const DynamicFormSubmission = models.DynamicFormSubmission || model("DynamicFormSubmission", formSubmissionSchema);
export const ApplicationDocumentChecklist = models.ApplicationDocumentChecklist || model("ApplicationDocumentChecklist", documentChecklistSchema);
