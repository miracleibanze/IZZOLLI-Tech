import { model, models, Schema } from "mongoose";

const businessSchema = new Schema({
  ownerUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  businessName: { type: String, required: true, trim: true, maxlength: 180 },
  email: { type: String, required: true, lowercase: true, maxlength: 254 },
  phone: { type: String, maxlength: 32 },
  category: { type: String, maxlength: 120 },
  country: { type: String, maxlength: 120 },
  location: { type: String, maxlength: 180 },
  website: { type: String, maxlength: 2048 },
  description: { type: String, maxlength: 5000 },
  contactPerson: { type: String, maxlength: 140 },
  logoUrl: { type: String, maxlength: 2048 },
  status: { type: String, enum: ["PENDING", "ACTIVE", "SUSPENDED"], default: "PENDING" },
}, { timestamps: true, strict: "throw" });

const businessRequestSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
  type: { type: String, enum: ["PROFESSIONAL_SERVICE", "TECHNOLOGY_SERVICE", "OTHER"], required: true },
  details: { type: Schema.Types.Mixed, required: true },
  status: { type: String, enum: ["REQUESTED", "UNDER_REVIEW", "RESPONDED", "COMPLETED", "CANCELLED"], default: "REQUESTED" },
  responses: { type: [Schema.Types.Mixed], default: [] },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true, strict: "throw" });

const meetingSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
  purpose: { type: String, required: true, maxlength: 1000 },
  preferredStartAt: { type: Date, required: true },
  format: { type: String, enum: ["ONLINE", "PHYSICAL"], required: true },
  notes: { type: String, maxlength: 3000 },
  confirmedStartAt: Date,
  status: { type: String, enum: ["REQUESTED", "CONFIRMED", "RESCHEDULED", "REJECTED", "CANCELLED"], default: "REQUESTED" },
  overlapKey: { type: String },
}, { timestamps: true, strict: "throw" });

const hiringRequestSchema = new Schema({
  businessId: { type: Schema.Types.ObjectId, ref: "Business", required: true, index: true },
  role: { type: String, required: true, maxlength: 180 },
  description: { type: String, required: true, maxlength: 10000 },
  skills: { type: [String], default: [] },
  numberRequired: { type: Number, required: true, min: 1 },
  experienceLevel: { type: String, maxlength: 120 },
  startDate: Date,
  duration: { type: String, maxlength: 120 },
  budget: { type: String, maxlength: 180 },
  locationPreference: { type: String, maxlength: 180 },
  status: { type: String, enum: ["REQUESTED", "UNDER_REVIEW", "RESPONDED", "COMPLETED", "CANCELLED"], default: "REQUESTED" },
}, { timestamps: true, strict: "throw" });

const eventSchema = new Schema({
  name: { type: String, required: true, maxlength: 180 },
  description: { type: String, maxlength: 5000 },
  organizer: { type: String, maxlength: 180 },
  date: { type: Date, required: true },
  location: { type: String, required: true, maxlength: 180 },
  category: { type: String, maxlength: 120 },
  expectedAttendance: { type: Number, min: 0 },
  workforceNeeds: { type: [Schema.Types.Mixed], default: [] },
  registrationDeadline: Date,
  tasks: { type: [Schema.Types.Mixed], default: [] },
  status: { type: String, enum: ["DRAFT", "PLANNING", "PUBLISHED", "COMPLETED", "CANCELLED"], default: "DRAFT" },
}, { timestamps: true, strict: "throw" });

const eventRequestSchema = new Schema({
  organizerDetails: { type: Schema.Types.Mixed, required: true },
  eventRequirements: { type: Schema.Types.Mixed, required: true },
  status: { type: String, enum: ["REQUESTED", "UNDER_REVIEW", "CONFIRMED", "COMPLETED", "CANCELLED"], default: "REQUESTED" },
  responses: { type: [Schema.Types.Mixed], default: [] },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true, strict: "throw" });

const volunteerSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  applicantDetails: { type: Schema.Types.Mixed, required: true },
  skills: { type: [String], default: [] },
  availability: { type: Schema.Types.Mixed },
  status: { type: String, enum: ["RECEIVED", "UNDER_REVIEW", "ACCEPTED", "REJECTED"], default: "RECEIVED" },
}, { timestamps: true, strict: "throw" });

const jobSchema = new Schema({
  title: { type: String, required: true, maxlength: 180 },
  department: { type: String, maxlength: 120 },
  description: { type: String, required: true, maxlength: 10000 },
  responsibilities: { type: [String], default: [] },
  qualifications: { type: [String], default: [] },
  skills: { type: [String], default: [] },
  deadline: { type: Date, required: true },
  employmentType: { type: String, enum: ["FULL_TIME", "PART_TIME", "CONTRACT", "INTERNSHIP"], required: true },
  location: { type: String, maxlength: 180 },
  status: { type: String, enum: ["DRAFT", "PUBLISHED", "CLOSED"], default: "DRAFT" },
}, { timestamps: true, strict: "throw" });
jobSchema.index({ status: 1, deadline: 1 });

const jobApplicationSchema = new Schema({
  jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true, index: true },
  applicantDetails: { type: Schema.Types.Mixed, required: true },
  education: { type: Schema.Types.Mixed },
  experience: { type: Schema.Types.Mixed },
  publicDocumentUrl: { type: String, maxlength: 2048 },
  coverLetter: { type: String, maxlength: 10000 },
  answers: { type: Schema.Types.Mixed },
  status: { type: String, enum: ["RECEIVED", "UNDER_REVIEW", "SHORTLISTED", "INTERVIEW", "ACCEPTED", "REJECTED", "WITHDRAWN"], default: "RECEIVED" },
  statusHistory: { type: [Schema.Types.Mixed], default: [] },
  internalNotes: { type: [Schema.Types.Mixed], default: [] },
}, { timestamps: true, strict: "throw" });

const interviewSchema = new Schema({
  applicationId: { type: Schema.Types.ObjectId, ref: "JobApplication", required: true, index: true },
  scheduledAt: { type: Date, required: true },
  format: { type: String, enum: ["ONLINE", "PHYSICAL"], required: true },
  locationOrLink: { type: String, required: true, maxlength: 2048 },
  interviewers: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
  status: { type: String, enum: ["SCHEDULED", "COMPLETED", "CANCELLED", "RESCHEDULED"], default: "SCHEDULED" },
  notes: { type: String, maxlength: 3000 },
}, { timestamps: true, strict: "throw" });

const eventWorkerAssignmentSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  workerUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, required: true, maxlength: 120 },
  shifts: { type: [Schema.Types.Mixed], default: [] },
  attendance: { type: String, enum: ["PENDING", "PRESENT", "ABSENT"], default: "PENDING" },
  status: { type: String, enum: ["ASSIGNED", "CONFIRMED", "COMPLETED", "CANCELLED"], default: "ASSIGNED" },
  assignedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
}, { timestamps: true, strict: "throw" });

const eventTaskSchema = new Schema({
  eventId: { type: Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  title: { type: String, required: true, maxlength: 180 },
  description: { type: String, maxlength: 3000 },
  assignees: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
  dueAt: Date,
  status: { type: String, enum: ["PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED"], default: "PENDING" },
  completionNote: { type: String, maxlength: 3000 },
}, { timestamps: true, strict: "throw" });

const notificationSchema = new Schema({
  recipientId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, maxlength: 180 },
  message: { type: String, required: true, maxlength: 3000 },
  resourceType: { type: String, maxlength: 120 },
  resourceId: { type: Schema.Types.ObjectId },
  readAt: Date,
}, { timestamps: true, strict: "throw" });
notificationSchema.index({ recipientId: 1, readAt: 1 });
notificationSchema.index({ recipientId: 1, createdAt: -1 });

export const Business = models.Business || model("Business", businessSchema);
export const BusinessRequest = models.BusinessRequest || model("BusinessRequest", businessRequestSchema);
export const Meeting = models.Meeting || model("Meeting", meetingSchema);
export const HiringRequest = models.HiringRequest || model("HiringRequest", hiringRequestSchema);
export const Event = models.Event || model("Event", eventSchema);
export const EventRequest = models.EventRequest || model("EventRequest", eventRequestSchema);
export const VolunteerApplication = models.VolunteerApplication || model("VolunteerApplication", volunteerSchema);
export const Job = models.Job || model("Job", jobSchema);
export const JobApplication = models.JobApplication || model("JobApplication", jobApplicationSchema);
export const Notification = models.Notification || model("Notification", notificationSchema);
export const Interview = models.Interview || model("Interview", interviewSchema);
export const EventWorkerAssignment = models.EventWorkerAssignment || model("EventWorkerAssignment", eventWorkerAssignmentSchema);
export const EventTask = models.EventTask || model("EventTask", eventTaskSchema);
