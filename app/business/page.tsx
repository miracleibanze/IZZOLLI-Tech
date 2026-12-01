import Link from "next/link";
import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";

export default function BusinessPage() {
  return (
    <PublicShell title="Business services" description="Coordinate professional services, meetings, and trained-talent requests.">
      <Card className="max-w-2xl p-6">
        <h2 className="font-bold text-[#123B75]">Independent business account</h2>
        <p className="mt-3 text-sm leading-7 text-[#64748B]">Create a business account without a student invitation code. Full profile and request workflows will be available when the Business phase is complete.</p>
        <Link href="/register/business" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#123B75]">Create business account</Link>
      </Card>
    </PublicShell>
  );
}
