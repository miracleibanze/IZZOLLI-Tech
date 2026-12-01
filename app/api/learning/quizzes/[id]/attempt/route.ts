import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { quizSubmissionSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, Quiz, QuizAttempt, QuizQuestion, Grade } from "@/models/learning";
import { canStartQuizAttempt } from "@/lib/learning/workflows";
import mongoose from "mongoose";

function isTransactionsUnsupported(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const candidate = error as { code?: number; message?: string };
  return candidate.code === 20 ||
    /transaction numbers are only allowed/i.test(candidate.message ?? "");
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "STUDENT") throw new ApiError(403, "FORBIDDEN", "Student access is required.");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Quiz ID is invalid.");
    await connectToDatabase();
    const quiz = await Quiz.findById(id);
    if (!quiz || !quiz.published) throw new ApiError(404, "QUIZ_NOT_AVAILABLE", "Quiz not found.");
    if (quiz.opensAt && quiz.opensAt.getTime() > Date.now()) throw new ApiError(403, "QUIZ_NOT_OPEN", "Quiz is not open.");
    if (quiz.closesAt && quiz.closesAt.getTime() < Date.now()) throw new ApiError(403, "QUIZ_CLOSED", "Quiz is closed.");
    const enrollment = await Enrollment.findOne({ studentId: principal._id, courseId: quiz.courseId, status: "ACTIVE", paymentStatus: "VERIFIED" }).select("_id");
    if (!enrollment) throw new ApiError(403, "COURSE_ACCESS_DENIED", "Quiz is not available to your account.");
    const duration = quiz.durationMinutes ? quiz.durationMinutes * 60 * 1000 : 60 * 60 * 1000;
    const databaseSession = await mongoose.startSession();
    try {
      let attemptId: Types.ObjectId | undefined;
      let expiresAt: Date | undefined;
      await databaseSession.withTransaction(async () => {
        const attemptCount = await QuizAttempt.countDocuments(
          { quizId: quiz._id, studentId: principal._id },
          { session: databaseSession },
        );
        if (!canStartQuizAttempt(attemptCount, quiz.attemptsAllowed)) {
          throw new ApiError(409, "ATTEMPT_LIMIT_REACHED", "You have used all allowed attempts.");
        }
        const [created] = await QuizAttempt.create([{
          quizId: quiz._id,
          studentId: principal._id,
          startedAt: new Date(),
          expiresAt: new Date(Date.now() + duration),
          status: "IN_PROGRESS",
        }], { session: databaseSession });
        attemptId = created._id;
        expiresAt = created.expiresAt;
      });
      if (!attemptId || !expiresAt) {
        throw new Error("Quiz attempt transaction completed without creating an attempt.");
      }
      return successResponse({ attemptId: attemptId.toString(), expiresAt });
    } catch (error) {
      if (isTransactionsUnsupported(error)) {
        throw new ApiError(
          503,
          "QUIZ_DATABASE_SETUP_REQUIRED",
          "Quiz attempts require MongoDB transactions. Configure a replica set or MongoDB Atlas.",
        );
      }
      throw error;
    } finally {
      await databaseSession.endSession();
    }
  } catch (error) {
    return errorResponse(error);
  }
}
