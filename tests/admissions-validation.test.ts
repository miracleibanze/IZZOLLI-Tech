import assert from "node:assert/strict";
import test from "node:test";
import { validateDynamicAnswers } from "../lib/admissions/dynamic-validation";

test("required dynamic fields are enforced server-side", () => {
  assert.throws(
    () => validateDynamicAnswers([
      { id: "full_name", type: "SHORT_TEXT", label: "Full name", required: true, order: 0 },
    ], {}),
    /Full name is required/,
  );
});

test("dynamic answer validation accepts and normalizes valid fields", () => {
  const result = validateDynamicAnswers([
    { id: "email", type: "EMAIL", label: "Email", required: true, order: 0 },
    { id: "source", type: "URL", label: "Source", required: true, order: 1 },
  ], {
    email: " student@example.com ",
    source: "https://example.com/document",
  });

  assert.deepEqual(result, {
    email: "student@example.com",
    source: "https://example.com/document",
  });
});
