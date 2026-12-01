import type { RoleName } from "@/models/role";

export const PERMISSION_REGISTRY = {
  "users.read": "View user accounts",
  "users.update": "Update user accounts",
  "admins.create": "Create staff accounts",
  "admins.manage": "Manage staff accounts and roles",
  "roles.manage": "Manage staff roles",
  "invitationCodes.create": "Create student invitation codes",
  "invitationCodes.manage": "View and revoke student invitation codes",
  "universities.create": "Create universities",
  "universities.update": "Update universities",
  "applications.read": "View admissions applications",
  "applications.assign": "Assign admissions advisors",
  "applications.review": "Review admissions applications",
  "applications.update": "Update admissions applications",
  "forms.create": "Create operational forms",
  "forms.publish": "Publish operational forms",
  "courses.create": "Create courses",
  "courses.update": "Update courses",
  "assignments.create": "Create assignments",
  "submissions.review": "Review assignment submissions",
  "submissions.grade": "Grade assignment submissions",
  "payments.verify": "Verify course payments",
  "businesses.manage": "Manage business accounts and requests",
  "meetings.manage": "Manage business meetings",
  "events.manage": "Manage events",
  "volunteers.manage": "Manage event volunteers",
  "jobs.manage": "Manage job listings",
  "jobApplications.review": "Review job applications",
  "reports.read": "View operational reports",
  "settings.manage": "Manage platform settings",
} as const;

export type Permission = keyof typeof PERMISSION_REGISTRY;
export const PERMISSIONS = Object.keys(PERMISSION_REGISTRY) as Permission[];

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
