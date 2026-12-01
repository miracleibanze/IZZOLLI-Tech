import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, Lesson, LessonProgress } from "@/models/learning";

const progressSchema = z.object({
  lessonId: z.string().regex(/^[0-9a-fA-F]{24}$/),
}).strict();

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    const parsed = progressSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const lesson = await Lesson.findById(parsed.data.lessonId).select("moduleId");
    if (!lesson) throw new ApiError(404, "LESSON_NOT_FOUND", "Lesson not found.");
    const module = await (await import("@/models/learning")).CourseModule.findById(lesson.moduleId).select("courseId");
    if (!module) throw new ApiError(404, "MODULE_NOT_FOUND", "Module not found.");
    const enrollment = await Enrollment.findOne({ studentId: principal._id, courseId: module.courseId, status: "ACTIVE", paymentStatus: "VERIFIED" }).select("_id");
    if (!enrollment) throw new ApiError(403, "COURSE_ACCESS_DENIED", "This course is not active for your account.");
    await LessonProgress.findOneAndUpdate(
      { studentId: principal._id, lessonId: lesson._id },
      { $setOnInsert: { studentId: principal._id, lessonId: lesson._id, courseId: module.courseId, completedAt: new Date() } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    const completed = await LessonProgress.countDocuments({ studentId: principal._id, courseId: module.courseId });
    const moduleIds = await (await import("@/models/learning")).CourseModule.find({ courseId: module.courseId, status: "PUBLISHED" }).distinct("_id");
    const totalLessons = await Lesson.countDocuments({ moduleId: { $in: moduleIds }, published: true });
    const progress = totalLessons === 0 ? 0 : Math.min(100, Math.round((completed / totalLessons) * 100));
    await Enrollment.updateOne({ _id: enrollment._id }, { $set: { progress } });
    return successResponse({ completed, totalLessons, progress });
  } catch (error) {
    return errorResponse(error);
  }
}
