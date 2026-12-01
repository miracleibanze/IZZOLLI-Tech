import { ApiError, errorResponse, successResponse } from "@/lib/api";
import { getCurrentPrincipal } from "@/lib/auth/authorization";
import { connection } from "next/server";

export async function GET() {
  try {
    await connection();
    const principal = await getCurrentPrincipal();
    if (!principal) {
      throw new ApiError(401, "UNAUTHENTICATED", "Sign in to continue.");
    }
    return successResponse({
      user: {
        id: principal._id.toString(),
        fullName: principal.fullName,
        email: principal.email,
        accountType: principal.accountType,
        memberships: principal.memberships,
        roles: principal.roles.map((role) => role.name),
        permissions: principal.permissions,
        mustChangePassword: principal.mustChangePassword,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
