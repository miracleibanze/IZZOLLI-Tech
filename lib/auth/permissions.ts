import type { RoleName } from "@/models/role";

export const PERMISSIONS = [
  "users.read",
  "users.update",
  "admins.create",
  "admins.manage",
  "roles.manage",
  "invitationCodes.create",
  "invitationCodes.manage",
  "universities.create",
  "universities.update",
  "applications.read",
  "applications.assign",
  "applications.review",
  "applications.update",
  "forms.create",
  "forms.publish",
  "courses.create",
  "courses.update",
  "assignments.create",
  "submissions.review",
  "submissions.grade",
  "payments.verify",
  "businesses.manage",
  "meetings.manage",
  "events.manage",
  "volunteers.manage",
  "jobs.manage",
  "jobApplications.review",
  "reports.read",
  "settings.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<RoleName, readonly Permission[] | ["*"]> = {
  SUPER_ADMIN: ["*"],
  GENERAL_ADMIN: [
    "users.read",
    "users.update",
    "universities.create",
    "universities.update",
    "applications.read",
    "applications.assign",
    "applications.review",
    "applications.update",
    "invitationCodes.create",
    "invitationCodes.manage",
    "forms.create",
    "forms.publish",
    "courses.create",
    "courses.update",
    "assignments.create",
    "submissions.review",
    "submissions.grade",
    "payments.verify",
    "businesses.manage",
    "meetings.manage",
    "events.manage",
    "volunteers.manage",
    "jobs.manage",
    "jobApplications.review",
    "reports.read",
  ],
  ADMISSIONS_ADMIN: [
    "invitationCodes.create",
    "universities.create",
    "universities.update",
    "applications.read",
    "applications.assign",
    "applications.review",
    "applications.update",
    "forms.create",
    "forms.publish",
    "reports.read",
  ],
  ADMISSIONS_ADVISOR: [
    "applications.read",
    "applications.review",
    "applications.update",
  ],
  ACADEMIC_ADMIN: [
    "courses.create",
    "courses.update",
    "assignments.create",
    "submissions.review",
    "submissions.grade",
    "reports.read",
  ],
  LECTURER: [
    "courses.update",
    "assignments.create",
    "submissions.review",
    "submissions.grade",
  ],
  FINANCE_ADMIN: ["payments.verify", "reports.read"],
  BUSINESS_ADMIN: ["businesses.manage", "meetings.manage", "reports.read"],
  EVENTS_ADMIN: ["events.manage", "volunteers.manage", "reports.read"],
  HR_ADMIN: ["jobs.manage", "jobApplications.review", "reports.read"],
  SUPPORT_ADMIN: ["users.read", "users.update"],
};

export function hasPermission(
  assignedPermissions: readonly string[],
  requiredPermission: Permission,
): boolean {
  return (
    assignedPermissions.includes("*") ||
    assignedPermissions.includes(requiredPermission)
  );
}

export function getPermissions(
  assignedPermissions: readonly string[],
): Permission[] {
  if (assignedPermissions.includes("*")) {
    return [...PERMISSIONS];
  }

  return PERMISSIONS.filter((permission) =>
    assignedPermissions.includes(permission),
  );
}
