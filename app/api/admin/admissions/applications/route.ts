import { errorResponse, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AdmissionApplication } from "@/models/admissions";

export async function GET(request: Request) {
  try {
    await requirePermission("applications.read");
    await connectToDatabase();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 25));
    const status = url.searchParams.get("status");
    const filter: Record<string, unknown> = status ? { assistanceStatus: status } : {};
    const [items, total] = await Promise.all([
      AdmissionApplication.find(filter)
        .populate("studentId", "fullName email")
        .populate("universityId", "name country")
        .populate("programId", "name studyLevel")
        .populate("assignedAdvisorId", "fullName email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      AdmissionApplication.countDocuments(filter),
    ]);
    return successResponse({
      items,
      pagination: { page, limit, total },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
