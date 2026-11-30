import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Forbidden() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-[#F59E0B]">403</p>
        <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">Access denied</h1>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          Your account does not have permission to access this resource.
        </p>
        <Link href="/" className="mt-6 inline-block">
          <Button variant="outline">Return home</Button>
        </Link>
      </div>
    </main>
  );
}
