import { errorResponse, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { AuditLog } from "@/models/audit-log";

export async function GET(request: Request) {
  try {
    await requirePermission("settings.manage");
    await connectToDatabase();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 50));
    const [items, total] = await Promise.all([
      AuditLog.find().populate("actorId", "fullName email").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      AuditLog.countDocuments(),
    ]);
    return successResponse({ items, pagination: { page, limit, total } });
  } catch (error) {
    return errorResponse(error);
  }
}
