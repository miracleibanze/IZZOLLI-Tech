import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { assignmentSubmissionSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Assignment, AssignmentSubmission, Enrollment } from "@/models/learning";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Assignment ID is invalid.");
    const parsed = assignmentSubmissionSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const assignment = await Assignment.findById(id);
    if (!assignment || !assignment.published) throw new ApiError(404, "ASSIGNMENT_NOT_AVAILABLE", "Assignment not found.");
    if (assignment.openAt && assignment.openAt.getTime() > Date.now()) throw new ApiError(403, "ASSIGNMENT_NOT_OPEN", "This assignment is not open yet.");
    const enrollment = await Enrollment.findOne({ studentId: principal._id, courseId: assignment.courseId, status: "ACTIVE", paymentStatus: "VERIFIED" }).select("_id");
    if (!enrollment) throw new ApiError(403, "COURSE_ACCESS_DENIED", "This assignment is not available to your account.");
    const late = Boolean(assignment.dueAt && assignment.dueAt.getTime() < Date.now());
    const submission = await AssignmentSubmission.findOneAndUpdate(
      { assignmentId: assignment._id, studentId: principal._id },
      {
        $set: {
          answers: parsed.data.answers,
          draftStatus: false,
          submittedAt: new Date(),
          late,
          gradeStatus: "PENDING",
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return successResponse({ submission }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
