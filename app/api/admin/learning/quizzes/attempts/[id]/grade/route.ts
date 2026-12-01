import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { quizManualGradeSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { QuizAttempt, Quiz, Grade } from "@/models/learning";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("submissions.grade");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Attempt ID is invalid.");
    const parsed = quizManualGradeSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const attempt = await QuizAttempt.findById(id);
    if (!attempt) throw new ApiError(404, "ATTEMPT_NOT_FOUND", "Quiz attempt not found.");
    const quiz = await Quiz.findById(attempt.quizId);
    if (!quiz) throw new ApiError(404, "QUIZ_NOT_FOUND", "Quiz not found.");
    if (parsed.data.manualScore + attempt.objectiveScore > quiz.totalMarks) {
      throw new ApiError(422, "MARKS_TOO_HIGH", "Manual and objective marks exceed total quiz marks.");
    }
    attempt.manualScore = parsed.data.manualScore;
    await attempt.save();
    await Grade.findOneAndUpdate(
      { studentId: attempt.studentId, courseId: quiz.courseId, sourceType: "QUIZ", sourceId: quiz._id },
      {
        $set: {
          marks: attempt.objectiveScore + attempt.manualScore,
          feedback: parsed.data.feedback,
          publishedAt: parsed.data.publish ? new Date() : undefined,
        },
        $push: { gradingHistory: { manualScore: attempt.manualScore, objectiveScore: attempt.objectiveScore, gradedBy: actor._id, changedAt: new Date() } },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return successResponse({ attemptId: attempt._id.toString(), objectiveScore: attempt.objectiveScore, manualScore: attempt.manualScore });
  } catch (error) {
    return errorResponse(error);
  }
}
