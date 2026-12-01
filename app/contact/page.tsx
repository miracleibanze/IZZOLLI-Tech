import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";

export default function ContactPage() {
  return (
    <PublicShell title="Contact" description="Official contact channels are supplied by IZZOLLI administrators.">
      <Card className="max-w-2xl p-6"><h2 className="font-bold text-[#123B75]">Contact information</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">No official email address or phone number has been supplied for this workspace. Please wait for administrators to publish the official contact channel; no contact details are fabricated here.</p></Card>
    </PublicShell>
  );
}
