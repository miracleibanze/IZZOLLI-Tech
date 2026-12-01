import { errorResponse, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { DynamicForm } from "@/models/admissions";

export async function GET() {
  try {
    await requireCurrentPrincipal();
    await connectToDatabase();
    const items = await DynamicForm.find({ scope: "ADMISSIONS", status: "PUBLISHED" })
      .select("name purpose version fields")
      .sort({ name: 1, version: -1 })
      .lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}
