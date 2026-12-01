import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { meetingRequestSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Business, Meeting } from "@/models/operations";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "BUSINESS") throw new ApiError(403, "FORBIDDEN", "Business access is required.");
    const parsed = meetingRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const business = await Business.findOne({ ownerUserId: principal._id }).select("_id");
    if (!business) throw new ApiError(409, "BUSINESS_PROFILE_REQUIRED", "Complete your business profile before requesting a meeting.");
    if (parsed.data.preferredStartAt.getTime() <= Date.now()) {
      throw new ApiError(422, "MEETING_TIME_INVALID", "Preferred meeting time must be in the future.");
    }
    const start = parsed.data.preferredStartAt;
    const conflict = await Meeting.findOne({
      status: "CONFIRMED",
      confirmedStartAt: {
        $gte: new Date(start.getTime() - 60 * 60 * 1000),
        $lt: new Date(start.getTime() + 60 * 60 * 1000),
      },
    }).select("_id");
    if (conflict) throw new ApiError(409, "MEETING_CONFLICT", "That meeting time is already confirmed.");
    const meeting = await Meeting.create({
      businessId: business._id,
      purpose: parsed.data.purpose,
      preferredStartAt: parsed.data.preferredStartAt,
      format: parsed.data.format,
      notes: parsed.data.notes,
    });
    return successResponse({ meeting }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
