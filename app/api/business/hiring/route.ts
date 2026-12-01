import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { hiringRequestSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Business, HiringRequest } from "@/models/operations";

export async function GET() {
  try {
    const principal = await requireCurrentPrincipal();
    await connectToDatabase();
    const business = await Business.findOne({ ownerUserId: principal._id }).select("_id");
    if (!business) return successResponse({ items: [] });
    const items = await HiringRequest.find({ businessId: business._id }).sort({ createdAt: -1 }).lean();
    return successResponse({ items });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "BUSINESS") throw new ApiError(403, "FORBIDDEN", "Business access is required.");
    const parsed = hiringRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const business = await Business.findOne({ ownerUserId: principal._id }).select("_id");
    if (!business) throw new ApiError(409, "BUSINESS_PROFILE_REQUIRED", "Complete your business profile first.");
    const item = await HiringRequest.create({ businessId: business._id, ...parsed.data });
    return successResponse({ hiringRequest: item }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
