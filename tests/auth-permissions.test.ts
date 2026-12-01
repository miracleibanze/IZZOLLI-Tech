import assert from "node:assert/strict";
import test from "node:test";
import {
  getPermissions,
  hasPermission,
  PERMISSIONS,
  ROLE_PERMISSIONS,
} from "../lib/auth/permissions";

test("the super-admin wildcard grants the complete permission registry", () => {
  const permissions = ROLE_PERMISSIONS.SUPER_ADMIN;

  assert.deepEqual(permissions, ["*"]);
  assert.deepEqual(getPermissions(permissions), PERMISSIONS);
  assert.equal(hasPermission(permissions, "settings.manage"), true);
});

test("role permissions remain scoped to their assigned responsibilities", () => {
  const permissions = ROLE_PERMISSIONS.FINANCE_ADMIN;

  assert.equal(hasPermission(permissions, "payments.verify"), true);
  assert.equal(hasPermission(permissions, "jobs.manage"), false);
  assert.equal(getPermissions(permissions).includes("jobs.manage"), false);
});
