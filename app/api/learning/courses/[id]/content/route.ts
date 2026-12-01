import { Types } from "mongoose";
import { ApiError, errorResponse, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { Assignment, CourseModule, Enrollment, Lesson, Quiz } from "@/models/learning";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const principal = await requireCurrentPrincipal();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Course ID is invalid.");
    await connectToDatabase();
    const enrollment = await Enrollment.findOne({
      studentId: principal._id,
      courseId: id,
      status: "ACTIVE",
      paymentStatus: "VERIFIED",
    }).select("_id");
    if (!enrollment) throw new ApiError(403, "COURSE_ACCESS_DENIED", "This course is not active for your account.");
    const modules = await CourseModule.find({ courseId: id, status: "PUBLISHED" }).sort({ order: 1 }).lean();
    const lessons = await Lesson.find({
      moduleId: { $in: modules.map((module) => module._id) },
      published: true,
    }).sort({ order: 1 }).lean();
    const [assignments, quizzes] = await Promise.all([
      Assignment.find({ courseId: id, published: true }).sort({ dueAt: 1 }).lean(),
      Quiz.find({ courseId: id, published: true }).sort({ opensAt: 1 }).lean(),
    ]);
    return successResponse({ modules, lessons, assignments, quizzes });
  } catch (error) {
    return errorResponse(error);
  }
}
