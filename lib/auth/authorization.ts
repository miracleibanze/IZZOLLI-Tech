import "server-only";
import { ApiError } from "@/lib/api";
import { getPermissions, hasPermission, type Permission } from "@/lib/auth/permissions";
import { findSessionUser, getSessionToken } from "@/lib/auth/session";
import type { RoleName } from "@/models/role";
import type { UserDocument } from "@/models/user";
import { connection } from "next/server";

export type PopulatedRole = {
  _id: unknown;
  name: RoleName;
  permissions: string[];
};

export type Principal = Omit<UserDocument, "roles"> & {
  roles: PopulatedRole[];
  permissions: Permission[];
  mustChangePassword: boolean;
};

export async function getCurrentPrincipal(): Promise<Principal | null> {
  await connection();
  const token = await getSessionToken();
  if (!token) {
    return null;
  }

  const user = await findSessionUser(token);
  if (!user) {
    return null;
  }

  const roles = user.roles as unknown as PopulatedRole[];
  const assignedPermissions = roles.flatMap((role) => role.permissions);

  return {
    ...user,
    roles,
    permissions: getPermissions(assignedPermissions),
    mustChangePassword: Boolean(user.mustChangePassword),
  } as Principal;
}

export async function requireCurrentPrincipal(): Promise<Principal> {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
  }
  if (principal.mustChangePassword) {
    throw new ApiError(
      403,
      "PASSWORD_CHANGE_REQUIRED",
      "Change your temporary password before continuing.",
    );
  }
  return principal;
}

export async function requirePermission(
  permission: Permission,
): Promise<Principal> {
  const principal = await requireCurrentPrincipal();
  const assignedPermissions = principal.roles.flatMap((role) => role.permissions);
  if (!hasPermission(assignedPermissions, permission)) {
    throw new ApiError(403, "FORBIDDEN", "You do not have permission to do this.");
  }
  return principal;
}

export async function requireStaff(): Promise<Principal> {
  const principal = await requireCurrentPrincipal();
  if (principal.accountType !== "STAFF" || principal.roles.length === 0) {
    throw new ApiError(403, "FORBIDDEN", "Staff access is required.");
  }
  return principal;
}

export function getDashboardPath(principal: {
  accountType: UserDocument["accountType"];
}): string {
  switch (principal.accountType) {
    case "STUDENT":
      return "/dashboard/student";
    case "BUSINESS":
      return "/dashboard/business";
    case "STAFF":
      return "/dashboard/admin";
  }
}
