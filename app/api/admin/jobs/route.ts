import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import { requirePermission } from "@/lib/auth/authorization";
import { jobCreateSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { Job } from "@/models/operations";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("jobs.manage");
    const parsed = jobCreateSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const job = await Job.create(parsed.data);
    await writeAuditLog({
      actorId: actor._id,
      action: "job.create",
      targetType: "Job",
      targetId: job._id,
      after: { title: job.title, status: job.status, deadline: job.deadline },
    });
    return successResponse({ job }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
