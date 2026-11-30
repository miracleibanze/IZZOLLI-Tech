import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Unauthorized() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-[#155EEF]">401</p>
        <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">Sign in required</h1>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          Please sign in to access this part of IZZOLLI Tech.
        </p>
        <Link href="/login" className="mt-6 inline-block">
          <Button>Login</Button>
        </Link>
      </div>
    </main>
  );
}
