import { Types } from "mongoose";
import {
  ApiError,
  assertSameOrigin,
  errorResponse,
  getRequestIdentity,
  readJson,
  successResponse,
} from "@/lib/api";
import { writeAuditLog } from "@/lib/auth/audit";
import { requirePermission } from "@/lib/auth/authorization";
import { updateUserRolesSchema } from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { ROLE_NAMES, Role, type RoleName } from "@/models/role";
import { User } from "@/models/user";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("admins.manage");
    const { id } = await params;
    if (!Types.ObjectId.isValid(id)) {
      throw new ApiError(400, "INVALID_ID", "User ID is invalid.");
    }
    if (actor._id.toString() === id) {
      throw new ApiError(403, "SELF_ROLE_CHANGE", "You cannot change your own roles.");
    }

    const parsed = updateUserRolesSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return errorResponse(parsed.error);
    }
    if (
      parsed.data.roleNames.some((name) => !ROLE_NAMES.includes(name as (typeof ROLE_NAMES)[number]))
    ) {
      throw new ApiError(422, "INVALID_ROLE", "One or more selected roles are invalid.");
    }
    if (
      parsed.data.roleNames.includes("SUPER_ADMIN") &&
      !actor.roles.some((role) => role.name === "SUPER_ADMIN")
    ) {
      throw new ApiError(403, "FORBIDDEN", "Only a super admin can grant this role.");
    }

    await connectToDatabase();
    const target = await User.findById(id).lean<{
      _id: Types.ObjectId;
      accountType: string;
      roles: Types.ObjectId[];
    }>();
    if (!target || target.accountType !== "STAFF") {
      throw new ApiError(404, "STAFF_USER_NOT_FOUND", "Staff account not found.");
    }

    const roles = await Role.find({ name: { $in: parsed.data.roleNames } });
    if (roles.length !== parsed.data.roleNames.length) {
      throw new ApiError(409, "ROLES_NOT_PROVISIONED", "One or more roles are unavailable.");
    }

    const previousRoles = await Role.find({ _id: { $in: target.roles } })
      .select("_id name")
      .lean<Array<{ _id: Types.ObjectId; name: RoleName }>>();
    const previousRoleIds = previousRoles.map((role) => role._id);
    const previousRoleNames = previousRoles.map((role) => role.name);
    await User.updateOne(
      { _id: target._id },
      { $set: { roles: roles.map((role) => role._id) } },
    );

    try {
      await writeAuditLog({
        actorId: actor._id,
        action: "staff.roles.update",
        targetType: "User",
        targetId: target._id,
        before: { roleNames: previousRoleNames },
        after: { roleNames: roles.map((role) => role.name) },
        metadata: {
          ipAddress: getRequestIdentity(request),
          userAgent: request.headers.get("user-agent"),
        },
      });
    } catch (error) {
      await User.updateOne({ _id: target._id }, { $set: { roles: previousRoleIds } });
      throw error;
    }

    return successResponse({
      userId: target._id.toString(),
      roles: roles.map((role) => role.name),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
