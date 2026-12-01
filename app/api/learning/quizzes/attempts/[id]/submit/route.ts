import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { quizSubmissionSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Quiz, QuizAttempt, QuizQuestion, Grade } from "@/models/learning";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Attempt ID is invalid.");
    const parsed = quizSubmissionSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const attempt = await QuizAttempt.findOne({ _id: id, studentId: principal._id, status: "IN_PROGRESS" });
    if (!attempt) throw new ApiError(404, "ATTEMPT_NOT_FOUND", "Active attempt not found.");
    if (attempt.expiresAt.getTime() < Date.now()) {
      attempt.status = "EXPIRED";
      await attempt.save();
      throw new ApiError(409, "ATTEMPT_EXPIRED", "The attempt time has expired.");
    }
    const quiz = await Quiz.findById(attempt.quizId);
    if (!quiz) throw new ApiError(404, "QUIZ_NOT_FOUND", "Quiz not found.");
    const questions = await QuizQuestion.find({ quizId: quiz._id }).lean();
    let objectiveScore = 0;
    let manualScore = 0;
    for (const question of questions) {
      const answer = parsed.data.answers[String(question._id)];
      if (question.manualGradingRequired) continue;
      const correct = question.correctObjectiveAnswer;
      if (Array.isArray(correct) && Array.isArray(answer)) {
        if (correct.length === answer.length && correct.every((value) => answer.includes(value))) objectiveScore += question.marks;
      } else if (correct !== undefined && JSON.stringify(correct) === JSON.stringify(answer)) {
        objectiveScore += question.marks;
      }
    }
    attempt.answers = parsed.data.answers;
    attempt.objectiveScore = objectiveScore;
    attempt.manualScore = manualScore;
    attempt.submittedAt = new Date();
    attempt.status = "SUBMITTED";
    await attempt.save();
    await Grade.findOneAndUpdate(
      { studentId: principal._id, courseId: quiz.courseId, sourceType: "QUIZ", sourceId: quiz._id },
      {
        $set: {
          marks: objectiveScore + manualScore,
          publishedAt: quiz.releaseResults ? new Date() : undefined,
        },
        $push: { gradingHistory: { objectiveScore, manualScore, submittedAt: attempt.submittedAt } },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return successResponse({
      attemptId: attempt._id.toString(),
      status: attempt.status,
      released: quiz.releaseResults,
      objectiveScore: quiz.releaseResults ? objectiveScore : undefined,
    });
  } catch (error) {
    return errorResponse(error);
  }
}
