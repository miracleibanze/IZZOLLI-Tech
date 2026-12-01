import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RegisterStudentForm } from "@/components/auth/register-student-form";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function RegisterPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <RegisterContent />
    </Suspense>
  );
}

async function RegisterContent() {
  const principal = await getCurrentPrincipal();
  if (principal) {
    redirect(
      principal.mustChangePassword
        ? "/account/change-password"
        : getDashboardPath(principal),
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-5 py-12">
      <Card className="w-full max-w-2xl p-6 sm:p-8">
        <Link href="/" className="text-sm font-bold text-[#155EEF]">
          IZZOLLI Tech
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">
          Create your student account
        </h1>
        <p className="mt-2 mb-6 text-sm leading-6 text-[#64748B]">
          One account can support admissions assistance, professional training, or both.
        </p>
        <RegisterStudentForm />
        <div className="mt-6 flex flex-col gap-3 border-t border-[#E2E8F0] pt-5 text-center text-sm sm:flex-row sm:justify-between">
          <Link href="/register/business" className="font-semibold text-[#155EEF]">
            Register a business
          </Link>
          <p className="text-[#64748B]">
            Already registered?{" "}
            <Link href="/login" className="font-semibold text-[#155EEF]">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
