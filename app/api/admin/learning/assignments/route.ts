import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { assignmentCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Assignment, Course } from "@/models/learning";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("assignments.create");
    const parsed = assignmentCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const course = await Course.findById(parsed.data.courseId).select("_id");
    if (!course) throw new ApiError(404, "COURSE_NOT_FOUND", "Course not found.");
    if (parsed.data.passingMarks > parsed.data.totalMarks) throw new ApiError(422, "PASSING_MARKS_INVALID", "Passing marks cannot exceed total marks.");
    const assignment = await Assignment.create({
      ...parsed.data,
      courseId: course._id,
      published: true,
    });
    await writeAuditLog({
      actorId: actor._id,
      action: "assignment.create",
      targetType: "Assignment",
      targetId: assignment._id,
      after: { title: assignment.title, courseId: course._id, totalMarks: assignment.totalMarks },
    });
    return successResponse({ assignment }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
