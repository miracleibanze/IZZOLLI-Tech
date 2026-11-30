import { Suspense } from "react";
import { unauthorized } from "next/navigation";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { Card } from "@/components/ui/card";
import { getCurrentPrincipal } from "@/lib/auth/authorization";

export default function ChangePasswordPage() {
  return (
    <Suspense fallback={<PasswordPageSkeleton />}>
      <ChangePasswordContent />
    </Suspense>
  );
}

async function ChangePasswordContent() {
  const principal = await getCurrentPrincipal();
  if (!principal) {
    unauthorized();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-5 py-12">
      <Card className="w-full max-w-lg p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#155EEF]">Account security</p>
        <h1 className="mt-2 text-2xl font-bold text-[#0F172A]">
          {principal.mustChangePassword ? "Set a new password" : "Change password"}
        </h1>
        <p className="mt-3 mb-6 text-sm leading-6 text-[#64748B]">
          {principal.mustChangePassword
            ? "Your staff account uses a temporary password. Create a private password to continue."
            : "Update your password. This will sign out your other active sessions."}
        </p>
        <ChangePasswordForm />
      </Card>
    </main>
  );
}

function PasswordPageSkeleton() {
  return <main className="min-h-screen bg-[#F8FAFC]" aria-busy="true" />;
}
