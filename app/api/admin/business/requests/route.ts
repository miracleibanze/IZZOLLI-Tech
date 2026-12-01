import { errorResponse, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { BusinessRequest, HiringRequest, Meeting, Business } from "@/models/operations";

export async function GET() {
  try {
    await requirePermission("businesses.manage");
    await connectToDatabase();
    const [businesses, requests, meetings, hiring] = await Promise.all([
      Business.find().sort({ createdAt: -1 }).lean(),
      BusinessRequest.find().sort({ createdAt: -1 }).lean(),
      Meeting.find().sort({ preferredStartAt: 1 }).lean(),
      HiringRequest.find().sort({ createdAt: -1 }).lean(),
    ]);
    return successResponse({ businesses, requests, meetings, hiring });
  } catch (error) {
    return errorResponse(error);
  }
}
