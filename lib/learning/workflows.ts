export function validatePaymentAmount(
  submittedAmount: number,
  planPrice: number,
): boolean {
  return Number.isFinite(submittedAmount) &&
    Math.abs(submittedAmount - planPrice) < 0.000001;
}

export function canStartQuizAttempt(
  existingAttemptCount: number,
  attemptsAllowed: number,
): boolean {
  return existingAttemptCount < attemptsAllowed;
}
