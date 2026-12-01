import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RegisterBusinessForm } from "@/components/auth/register-business-form";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function BusinessRegistrationPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <BusinessRegistrationContent />
    </Suspense>
  );
}

async function BusinessRegistrationContent() {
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
      <Card className="w-full max-w-lg p-6 sm:p-8">
        <Link href="/" className="text-sm font-bold text-[#155EEF]">
          IZZOLLI Tech
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">
          Create a business account
        </h1>
        <p className="mt-2 mb-6 text-sm leading-6 text-[#64748B]">
          Business accounts are independent of student invitation codes.
        </p>
        <RegisterBusinessForm />
        <p className="mt-6 text-center text-sm text-[#64748B]">
          Looking for a student account?{" "}
          <Link href="/register" className="font-semibold text-[#155EEF]">
            Register as a student
          </Link>
        </p>
      </Card>
    </main>
  );
}
