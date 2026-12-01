import { model, models, Schema } from "mongoose";

const courseCategorySchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, maxlength: 2000 },
  status: { type: String, enum: ["ACTIVE", "ARCHIVED"], default: "ACTIVE" },
}, { timestamps: true, strict: "throw" });

const courseSchema = new Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  slug: { type: String, required: true, unique: true, lowercase: true },
  summary: { type: String, required: true, maxlength: 1000 },
  description: { type: String, required: true, maxlength: 10000 },
  categoryId: { type: Schema.Types.ObjectId, ref: "CourseCategory" },
  objectives: { type: [String], default: [] },
  prerequisites: { type: [String], default: [] },
  duration: { type: String, maxlength: 100 },
  difficulty: { type: String, enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"], default: "BEGINNER" },
  capacity: { type: Number, min: 1 },
  status: { type: String, enum: ["DRAFT", "PUBLISHED", "ARCHIVED"], default: "DRAFT" },
  lecturerIds: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
  externalResourceLinks: { type: [{ label: String, url: String }], default: [] },
}, { timestamps: true, strict: "throw" });

const planSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  name: { type: String, required: true, maxlength: 120 },
  price: { type: Number, required: true, min: 0 },
  currency: { type: String, required: true, maxlength: 12 },
  billingPeriod: { type: String, maxlength: 60 },
  billingType: { type: String, enum: ["ONE_TIME", "RECURRING"], required: true },
  benefits: { type: [String], default: [] },
  available: { type: Boolean, default: true },
}, { timestamps: true, strict: "throw" });

const moduleSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  title: { type: String, required: true, maxlength: 180 },
  description: { type: String, maxlength: 3000 },
  order: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ["DRAFT", "PUBLISHED"], default: "DRAFT" },
}, { timestamps: true, strict: "throw" });

const lessonSchema = new Schema({
  moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule", required: true, index: true },
  title: { type: String, required: true, maxlength: 180 },
  summary: { type: String, maxlength: 1000 },
  textContent: { type: String, maxlength: 50000 },
  externalResourceLinks: { type: [{ label: String, url: String }], default: [] },
  order: { type: Number, required: true, min: 0 },
  published: { type: Boolean, default: false },
}, { timestamps: true, strict: "throw" });

const enrollmentSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  planId: { type: Schema.Types.ObjectId, ref: "SubscriptionPlan", required: true },
  status: { type: String, enum: ["PENDING_PAYMENT", "ACTIVE", "SUSPENDED", "COMPLETED", "CANCELLED"], default: "PENDING_PAYMENT" },
  paymentStatus: { type: String, enum: ["PENDING", "UNDER_REVIEW", "VERIFIED", "REJECTED", "REFUNDED", "CANCELLED"], default: "PENDING" },
  lecturerId: { type: Schema.Types.ObjectId, ref: "User" },
  startDate: Date,
  endDate: Date,
  progress: { type: Number, min: 0, max: 100, default: 0 },
}, { timestamps: true, strict: "throw" });
enrollmentSchema.index({ studentId: 1, courseId: 1, status: 1 });

const paymentSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  enrollmentId: { type: Schema.Types.ObjectId, ref: "Enrollment", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  planId: { type: Schema.Types.ObjectId, ref: "SubscriptionPlan", required: true },
  method: { type: String, required: true, maxlength: 120 },
  amount: { type: Number, required: true, min: 0 },
  currency: { type: String, required: true, maxlength: 12 },
  transactionReference: { type: String, required: true, maxlength: 180 },
  paidAt: { type: Date, required: true },
  status: { type: String, enum: ["PENDING", "UNDER_REVIEW", "VERIFIED", "REJECTED", "REFUNDED", "CANCELLED"], default: "PENDING" },
  reviewNote: { type: String, maxlength: 3000 },
  reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
  reviewedAt: Date,
}, { timestamps: true, strict: "throw" });

const assignmentSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule" },
  title: { type: String, required: true, maxlength: 180 },
  instructions: { type: String, required: true, maxlength: 10000 },
  questions: { type: [Schema.Types.Mixed], default: [] },
  openAt: Date,
  dueAt: Date,
  totalMarks: { type: Number, required: true, min: 0 },
  passingMarks: { type: Number, required: true, min: 0 },
  published: { type: Boolean, default: false },
}, { timestamps: true, strict: "throw" });

const submissionSchema = new Schema({
  assignmentId: { type: Schema.Types.ObjectId, ref: "Assignment", required: true, index: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  answers: { type: Schema.Types.Mixed, required: true },
  draftStatus: { type: Boolean, default: true },
  submittedAt: Date,
  late: { type: Boolean, default: false },
  gradeStatus: { type: String, enum: ["PENDING", "DRAFT", "PUBLISHED", "RETURNED"], default: "PENDING" },
  marks: Number,
  feedback: { type: String, maxlength: 5000 },
  gradingHistory: { type: [Schema.Types.Mixed], default: [] },
  returnedAt: Date,
}, { timestamps: true, strict: "throw" });
submissionSchema.index({ assignmentId: 1, studentId: 1 }, { unique: true });

const quizSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  moduleId: { type: Schema.Types.ObjectId, ref: "CourseModule" },
  title: { type: String, required: true, maxlength: 180 },
  opensAt: Date,
  closesAt: Date,
  durationMinutes: { type: Number, min: 1 },
  attemptsAllowed: { type: Number, min: 1, default: 1 },
  passingScore: { type: Number, min: 0, required: true },
  totalMarks: { type: Number, min: 0, required: true },
  randomize: { type: Boolean, default: false },
  releaseResults: { type: Boolean, default: false },
  published: { type: Boolean, default: false },
}, { timestamps: true, strict: "throw" });

const quizQuestionSchema = new Schema({
  quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
  type: { type: String, enum: ["SHORT_ANSWER", "MULTIPLE_CHOICE", "MULTIPLE_SELECT", "TRUE_FALSE"], required: true },
  prompt: { type: String, required: true, maxlength: 3000 },
  options: { type: [String], default: [] },
  marks: { type: Number, required: true, min: 0 },
  correctObjectiveAnswer: Schema.Types.Mixed,
  manualGradingRequired: { type: Boolean, default: false },
  order: { type: Number, default: 0 },
}, { timestamps: true, strict: "throw" });

const lessonProgressSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  lessonId: { type: Schema.Types.ObjectId, ref: "Lesson", required: true, index: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  completedAt: { type: Date, default: Date.now },
}, { timestamps: true, strict: "throw" });
lessonProgressSchema.index({ studentId: 1, lessonId: 1 }, { unique: true });

const quizAttemptSchema = new Schema({
  quizId: { type: Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  answers: { type: Schema.Types.Mixed, default: {} },
  startedAt: { type: Date, required: true },
  submittedAt: Date,
  expiresAt: { type: Date, required: true },
  objectiveScore: { type: Number, default: 0 },
  manualScore: { type: Number, default: 0 },
  status: { type: String, enum: ["IN_PROGRESS", "SUBMITTED", "EXPIRED"], default: "IN_PROGRESS" },
}, { timestamps: true, strict: "throw" });

const gradeSchema = new Schema({
  studentId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true, index: true },
  sourceType: { type: String, enum: ["ASSIGNMENT", "QUIZ"], required: true },
  sourceId: { type: Schema.Types.ObjectId, required: true },
  marks: { type: Number, required: true },
  feedback: { type: String, maxlength: 5000 },
  publishedAt: Date,
  gradingHistory: { type: [Schema.Types.Mixed], default: [] },
}, { timestamps: true, strict: "throw" });

const announcementSchema = new Schema({
  title: { type: String, required: true, maxlength: 180 },
  body: { type: String, required: true, maxlength: 10000 },
  authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  targets: { type: [Schema.Types.Mixed], default: [] },
  publishAt: { type: Date, default: Date.now },
  expiresAt: Date,
  readBy: { type: [Schema.Types.ObjectId], ref: "User", default: [] },
}, { timestamps: true, strict: "throw" });

export const CourseCategory = models.CourseCategory || model("CourseCategory", courseCategorySchema);
export const Course = models.Course || model("Course", courseSchema);
export const SubscriptionPlan = models.SubscriptionPlan || model("SubscriptionPlan", planSchema);
export const CourseModule = models.CourseModule || model("CourseModule", moduleSchema);
export const Lesson = models.Lesson || model("Lesson", lessonSchema);
export const Enrollment = models.Enrollment || model("Enrollment", enrollmentSchema);
export const Payment = models.Payment || model("Payment", paymentSchema);
export const Assignment = models.Assignment || model("Assignment", assignmentSchema);
export const AssignmentSubmission = models.AssignmentSubmission || model("AssignmentSubmission", submissionSchema);
export const Quiz = models.Quiz || model("Quiz", quizSchema);
export const QuizQuestion = models.QuizQuestion || model("QuizQuestion", quizQuestionSchema);
export const LessonProgress = models.LessonProgress || model("LessonProgress", lessonProgressSchema);
export const QuizAttempt = models.QuizAttempt || model("QuizAttempt", quizAttemptSchema);
export const Grade = models.Grade || model("Grade", gradeSchema);
export const Announcement = models.Announcement || model("Announcement", announcementSchema);
