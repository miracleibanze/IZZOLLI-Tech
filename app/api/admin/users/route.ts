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
import { ROLE_NAMES } from "@/models/role";
import { provisionStaffAccount } from "@/lib/auth/auth-service";
import {
  createStaffUserSchema,
} from "@/lib/auth/validation";
import { connectToDatabase } from "@/lib/mongodb";
import { Role } from "@/models/role";
import { User } from "@/models/user";

export const runtime = "nodejs";

export async function GET(request: Request) {
  try {
    await requirePermission("users.read");
    await connectToDatabase();
    const url = new URL(request.url);
    const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 25));
    const filter = url.searchParams.get("accountType")
      ? { accountType: url.searchParams.get("accountType") }
      : {};
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("fullName email phone accountType memberships status roles createdAt")
        .populate("roles", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);
    return successResponse({
      items: users.map((user) => ({
        id: user._id.toString(),
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        accountType: user.accountType,
        memberships: user.memberships,
        status: user.status,
        roles: (user.roles as unknown as Array<{ name: string }>).map(
          (role) => role.name,
        ),
        createdAt: user.createdAt,
      })),
      pagination: { page, limit, total },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const actor = await requirePermission("admins.create");
    const parsed = createStaffUserSchema.safeParse(await readJson(request));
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
    const roles = await Role.find({ name: { $in: parsed.data.roleNames } });
    if (roles.length !== parsed.data.roleNames.length) {
      throw new ApiError(409, "ROLES_NOT_PROVISIONED", "One or more roles are unavailable.");
    }

    const { user, temporaryPassword } = await provisionStaffAccount({
      fullName: parsed.data.fullName,
      email: parsed.data.email,
      roleIds: roles.map((role) => role._id),
      actorId: actor._id,
      metadata: {
        ipAddress: getRequestIdentity(request),
        userAgent: request.headers.get("user-agent") ?? undefined,
      },
    });

    return successResponse(
      {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          roles: roles.map((role) => role.name),
        },
        temporaryPassword,
        warning:
          "Share this temporary password through a secure channel. It is shown only once and must be changed at first sign-in.",
      },
      201,
    );
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === 11000
    ) {
      return errorResponse(
        new ApiError(409, "EMAIL_IN_USE", "An account with this email already exists."),
      );
    }
    return errorResponse(error);
  }
}
