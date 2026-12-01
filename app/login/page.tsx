import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal, getDashboardPath } from "@/lib/auth/authorization";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />}>
      <LoginContent />
    </Suspense>
  );
}

async function LoginContent() {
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
        <h1 className="mt-4 text-2xl font-bold text-[#0F172A]">Welcome back</h1>
        <p className="mt-2 mb-6 text-sm leading-6 text-[#64748B]">
          Sign in to continue to your IZZOLLI Tech workspace.
        </p>
        <LoginForm />
        <p className="mt-6 text-center text-sm text-[#64748B]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-[#155EEF]">
            Get started
          </Link>
        </p>
      </Card>
    </main>
  );
}
