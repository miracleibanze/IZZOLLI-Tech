import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requireCurrentPrincipal } from "@/lib/auth/authorization";
import { businessProfileSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Business } from "@/models/operations";

export async function GET() {
  try {
    const principal = await requireCurrentPrincipal();
    await connectToDatabase();
    const business = await Business.findOne({ ownerUserId: principal._id }).lean();
    return successResponse({ business });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PUT(request: Request) {
  try {
    assertSameOrigin(request);
    const principal = await requireCurrentPrincipal();
    if (principal.accountType !== "BUSINESS") throw new ApiError(403, "FORBIDDEN", "Business access is required.");
    const parsed = businessProfileSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const business = await Business.findOneAndUpdate(
      { ownerUserId: principal._id },
      { $set: { ...parsed.data, ownerUserId: principal._id } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    return successResponse({ business });
  } catch (error) {
    return errorResponse(error);
  }
}
