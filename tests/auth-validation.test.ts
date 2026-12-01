import assert from "node:assert/strict";
import test from "node:test";
import { studentRegistrationSchema } from "../lib/auth/validation";

test("an empty optional graduation year survives JSON submission as omitted", () => {
  const result = studentRegistrationSchema.safeParse({
    accountType: "STUDENT",
    fullName: "Example Student",
    email: "student@example.test",
    password: "example-password-123",
    memberships: ["ADMISSIONS"],
    invitationCode: "not-validated-here",
    acceptedPolicies: true,
    education: { graduationYear: null },
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.education?.graduationYear, undefined);
  }
});
