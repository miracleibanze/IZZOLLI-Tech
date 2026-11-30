import { Types } from "mongoose";
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  successResponse,
} from "@/lib/api";
import { writeAuditLog } from "@/lib/auth/audit";
import { requirePermission } from "@/lib/auth/authorization";
import { connectToDatabase } from "@/lib/mongodb";
import { InvitationCode } from "@/models/invitation-code";

export const runtime = "nodejs";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("invitationCodes.manage");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      throw new ApiError(400, "INVALID_ID", "Invitation code ID is invalid.");
    }

    await connectToDatabase();
    const invitation = await InvitationCode.findOneAndUpdate(
      { _id: id, revokedAt: null },
      { $set: { revokedAt: new Date() } },
      { new: true },
    ).select("scope maxUses usedCount expiresAt revokedAt");
    if (!invitation) {
      throw new ApiError(404, "INVITATION_NOT_FOUND", "Invitation code not found.");
    }

    try {
      await writeAuditLog({
        actorId: actor._id,
        action: "invitation.revoke",
        targetType: "InvitationCode",
        targetId: invitation._id,
        before: {
          revokedAt: null,
          scope: invitation.scope,
          usedCount: invitation.usedCount,
        },
        after: { revokedAt: invitation.revokedAt },
      });
    } catch (error) {
      await InvitationCode.updateOne(
        { _id: invitation._id },
        { $set: { revokedAt: null } },
      );
      throw error;
    }

    return successResponse({ id: invitation._id.toString(), revoked: true });
  } catch (error) {
    return errorResponse(error);
  }
}
