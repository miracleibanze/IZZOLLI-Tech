import { Types } from "mongoose";
import { ApiError, assertSameOrigin, errorResponse, readJson, successResponse } from "@/lib/api";
import {
  requirePermission,
  type Principal,
} from "@/lib/auth/authorization";
import { admissionsStatusSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { writeAuditLog } from "@/lib/auth/audit";
import { AdmissionApplication } from "@/models/admissions";
import { User } from "@/models/user";
import { createNotification } from "@/lib/notifications";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  let actor: Principal | undefined;
  try {
    assertSameOrigin(request);
    actor = await requirePermission("applications.update");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) throw new ApiError(400, "INVALID_ID", "Application ID is invalid.");
    const parsed = admissionsStatusSchema.safeParse(await readJson(request));
    if (!parsed.success) return errorResponse(parsed.error);
    await connectToDatabase();
    const application = await AdmissionApplication.findById(id);
    if (!application) throw new ApiError(404, "APPLICATION_NOT_FOUND", "Application not found.");

    if (parsed.data.assignedAdvisorId) {
      await requirePermission("applications.assign");
      const advisor = await User.findOne({
        _id: parsed.data.assignedAdvisorId,
        accountType: "STAFF",
        status: "ACTIVE",
      }).populate("roles", "name");
      if (!advisor) throw new ApiError(404, "ADVISOR_NOT_FOUND", "Active staff advisor not found.");
      const roleNames = (advisor.roles as unknown as Array<{ name: string }>).map((role) => role.name);
      if (!roleNames.includes("ADMISSIONS_ADVISOR") && !roleNames.includes("SUPER_ADMIN") && !roleNames.includes("ADMISSIONS_ADMIN")) {
        throw new ApiError(422, "INVALID_ADVISOR", "The selected staff account is not an admissions advisor.");
      }
      application.assignedAdvisorId = advisor._id;
    }

    const beforeStatus = application.assistanceStatus;
    application.assistanceStatus = parsed.data.status;
    if (parsed.data.universityOutcome) application.universityOutcome = parsed.data.universityOutcome;
    if (parsed.data.deadline) application.deadline = parsed.data.deadline;
    application.statusHistory.push({
      fromStatus: beforeStatus,
      toStatus: parsed.data.status,
      changedBy: actor._id,
      note: parsed.data.note,
    });
    await application.save();
    await writeAuditLog({
      actorId: actor._id,
      action: "admissions.application.update",
      targetType: "AdmissionApplication",
      targetId: application._id,
      before: { assistanceStatus: beforeStatus },
      after: {
        assistanceStatus: application.assistanceStatus,
        universityOutcome: application.universityOutcome,
        assignedAdvisorId: application.assignedAdvisorId,
        deadline: application.deadline,
      },
      metadata: { note: parsed.data.note },
    });
    await createNotification({
      recipientId: application.studentId,
      title: "Admissions application updated",
      message: `Your application status changed to ${parsed.data.status.replaceAll("_", " ")}.`,
      resourceType: "AdmissionApplication",
      resourceId: application._id,
    });
    return successResponse({ application });
  } catch (error) {
    return errorResponse(error);
  }
}
