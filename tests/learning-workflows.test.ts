import assert from "node:assert/strict";
import test from "node:test";
import { canStartQuizAttempt, validatePaymentAmount } from "../lib/learning/workflows";
import { manualPaymentSchema } from "../lib/auth/validation";

test("manual payment must exactly match the selected plan price", () => {
  assert.equal(validatePaymentAmount(125.5, 125.5), true);
  assert.equal(validatePaymentAmount(125.49, 125.5), false);
  assert.equal(validatePaymentAmount(0, 125.5), false);
  assert.equal(validatePaymentAmount(Number.NaN, 125.5), false);
});

test("quiz attempts stop at the configured limit", () => {
  assert.equal(canStartQuizAttempt(0, 3), true);
  assert.equal(canStartQuizAttempt(2, 3), true);
  assert.equal(canStartQuizAttempt(3, 3), false);
});

test("manual payment input requires a valid transaction reference", () => {
  const result = manualPaymentSchema.safeParse({
    enrollmentId: "507f1f77bcf86cd799439011",
    method: "Mobile money",
    amount: 125.5,
    currency: "usd",
    transactionReference: "TX-123",
    paidAt: "2026-12-01",
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.currency, "USD");
  }
});
