import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { eventRequestSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { EventRequest } from "@/models/operations";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const parsed = eventRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const item = await EventRequest.create(parsed.data);
    return successResponse({ request: item }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
