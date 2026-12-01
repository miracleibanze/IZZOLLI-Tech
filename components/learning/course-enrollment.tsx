"use client";

import { useState } from "react";

export function CourseEnrollment({
  courseId,
  plans,
}: {
  courseId: string;
  plans: Array<{ id: string; name: string; price: number; currency: string }>;
}) {
  const [planId, setPlanId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function enroll() {
    setError("");
    setSuccess("");
    const response = await fetch("/api/learning/enrollments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ courseId, planId }),
    });
    const payload = await response.json();
    if (!response.ok) setError(payload.error?.message ?? "Unable to enroll.");
    else setSuccess("Enrollment created. Submit payment details through your student dashboard.");
  }

  return (
    <div>
      {error ? <p role="alert" className="mt-3 text-sm text-red-700">{error}</p> : null}
      {success ? <p role="status" className="mt-3 text-sm text-[#155EEF]">{success}</p> : null}
      {plans.length ? (
        <>
          <label className="mt-4 block text-xs font-semibold text-[#475569]">Select plan<select value={planId} onChange={(event) => setPlanId(event.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-[#CBD5E1] px-3"><option value="">Choose a plan</option>{plans.map((plan) => <option key={plan.id} value={plan.id}>{plan.name} · {plan.currency} {plan.price}</option>)}</select></label>
          <button type="button" disabled={!planId} onClick={enroll} className="mt-4 min-h-11 w-full rounded-lg bg-[#155EEF] px-4 text-sm font-semibold text-white disabled:opacity-50">Enroll</button>
        </>
      ) : null}
    </div>
  );
}
