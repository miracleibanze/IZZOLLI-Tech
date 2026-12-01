import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { quizQuestionCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Quiz, QuizQuestion } from "@/models/learning";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    await requirePermission("assignments.create");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Quiz ID is invalid.");
    const parsed = quizQuestionCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const quiz = await Quiz.findById(id).select("_id");
    if (!quiz) throw new ApiError(404, "QUIZ_NOT_FOUND", "Quiz not found.");
    if (parsed.data.type !== "SHORT_ANSWER" && parsed.data.correctObjectiveAnswer === undefined) {
      throw new ApiError(422, "CORRECT_ANSWER_REQUIRED", "Objective questions require a correct answer.");
    }
    const question = await QuizQuestion.create({
      quizId: quiz._id,
      ...parsed.data,
      manualGradingRequired: parsed.data.type === "SHORT_ANSWER" || parsed.data.manualGradingRequired,
    });
    return successResponse({ question }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
