import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { quizCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Course, Quiz } from "@/models/learning";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    await requirePermission("assignments.create");
    const parsed = quizCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const course = await Course.findById(parsed.data.courseId).select("_id");
    if (!course) throw new ApiError(404, "COURSE_NOT_FOUND", "Course not found.");
    if (parsed.data.passingScore > parsed.data.totalMarks) throw new ApiError(422, "PASSING_SCORE_INVALID", "Passing score cannot exceed total marks.");
    const quiz = await Quiz.create({ ...parsed.data, courseId: course._id });
    return successResponse({ quiz }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
