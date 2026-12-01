import { errorResponse, successResponse } from "@/lib/api";
import { connectToDatabase } from "@/lib/mongodb";
import { University } from "@/models/admissions";

export async function GET() {
  try {
    await connectToDatabase();
    const items = await University.find({ publicStatus: "PUBLISHED" })
      .select("name country location logoUrl description officialWebsiteUrl assistanceAvailable")
      .sort({ name: 1 })
      .lean();
    return successResponse({ items });
  } catch (error) {
    if (!process.env.MONGODB_URI) {
      return successResponse({ items: [] });
    }
    return errorResponse(error);
  }
}
