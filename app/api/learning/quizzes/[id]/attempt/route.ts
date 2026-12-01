import { Types } from "mongoose";
import { z } from "zod";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { quizSubmissionSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Enrollment, Quiz, QuizAttempt, QuizQuestion, Grade } from "@/models/learning";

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
    const attemptCount = await QuizAttempt.countDocuments({ quizId: quiz._id, studentId: principal._id });
    if (attemptCount >= quiz.attemptsAllowed) throw new ApiError(409, "ATTEMPT_LIMIT_REACHED", "You have used all allowed attempts.");
    const duration = quiz.durationMinutes ? quiz.durationMinutes * 60 * 1000 : 60 * 60 * 1000;
    const attempt = await QuizAttempt.create({
      quizId: quiz._id,
      studentId: principal._id,
      startedAt: new Date(),
      expiresAt: new Date(Date.now() + duration),
      status: "IN_PROGRESS",
    });
    return successResponse({ attemptId: attempt._id.toString(), expiresAt: attempt.expiresAt });
  } catch (error) {
    return errorResponse(error);
  }
}
