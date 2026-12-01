import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { assignmentGradeSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Assignment, AssignmentSubmission, Grade } from "@/models/learning";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("submissions.grade");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Submission ID is invalid.");
    const parsed = assignmentGradeSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const submission = await AssignmentSubmission.findById(id);
    if (!submission) throw new ApiError(404, "SUBMISSION_NOT_FOUND", "Submission not found.");
    const assignment = await Assignment.findById(submission.assignmentId).select("courseId totalMarks");
    if (!assignment) throw new ApiError(404, "ASSIGNMENT_NOT_FOUND", "Assignment not found.");
    if (parsed.data.marks > assignment.totalMarks) throw new ApiError(422, "MARKS_TOO_HIGH", "Marks exceed the total marks for this assignment.");
    submission.marks = parsed.data.marks;
    submission.feedback = parsed.data.feedback;
    submission.gradeStatus = parsed.data.publish ? "PUBLISHED" : "DRAFT";
    submission.gradingHistory.push({
      marks: parsed.data.marks,
      feedback: parsed.data.feedback,
      gradedBy: actor._id,
      published: Boolean(parsed.data.publish),
      changedAt: new Date(),
    });
    await submission.save();
    await Grade.findOneAndUpdate(
      { studentId: submission.studentId, courseId: assignment.courseId, sourceType: "ASSIGNMENT", sourceId: submission.assignmentId },
      {
        $set: {
          marks: parsed.data.marks,
          feedback: parsed.data.feedback,
          publishedAt: parsed.data.publish ? new Date() : undefined,
        },
        $push: { gradingHistory: { marks: parsed.data.marks, feedback: parsed.data.feedback, gradedBy: actor._id, changedAt: new Date() } },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    await writeAuditLog({
      actorId: actor._id,
      action: "assignment.grade",
      targetType: "AssignmentSubmission",
      targetId: submission._id,
      after: { marks: parsed.data.marks, gradeStatus: submission.gradeStatus },
    });
    return successResponse({ submission });
  } catch (error) {
    return errorResponse(error);
  }
}
