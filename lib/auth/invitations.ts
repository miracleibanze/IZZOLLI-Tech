import { ApiError } from "@/lib/api";
import { hashToken, createOpaqueToken } from "@/lib/auth/crypto";
import { InvitationCode } from "@/models/invitation-code";
import type { ServiceMembership } from "@/models/user";

export function createInvitationCode(): string {
  return `IZZ-${createOpaqueToken(18).toUpperCase()}`;
}

export function invitationScopeFilter(
  memberships: readonly ServiceMembership[],
): Record<string, unknown> {
  if (memberships.length > 1) {
    return { scope: "ALL" };
  }
  return { scope: { $in: ["ALL", memberships[0]] } };
}

export async function consumeInvitationCode(
  code: string,
  memberships: readonly ServiceMembership[],
  session?: import("mongoose").ClientSession,
) {
  const invitation = await InvitationCode.findOneAndUpdate(
    {
      codeHash: hashToken(code.trim().toUpperCase()),
      revokedAt: null,
      expiresAt: { $gt: new Date() },
      $expr: { $lt: ["$usedCount", "$maxUses"] },
      ...invitationScopeFilter(memberships),
    },
    { $inc: { usedCount: 1 } },
    { new: true, session },
  ).select("_id scope");

  if (!invitation) {
    throw new ApiError(
      422,
      "INVITATION_INVALID",
      "The invitation code is invalid, expired, revoked, fully used, or outside its service scope.",
    );
  }

  return invitation;
}

export async function restoreInvitationUse(
  invitationId: import("mongoose").Types.ObjectId,
): Promise<void> {
  await InvitationCode.updateOne(
    { _id: invitationId, usedCount: { $gt: 0 } },
    { $inc: { usedCount: -1 } },
  );
}
