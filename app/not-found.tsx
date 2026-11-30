import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-[#155EEF]">404</p>
        <h1 className="mt-2 text-3xl font-bold text-[#0F172A]">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-[#64748B]">
          The page you requested does not exist or may have moved.
        </p>
        <Link href="/" className="mt-6 inline-block">
          <Button>Return home</Button>
        </Link>
      </div>
    </main>
  );
}
