import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";

export default function EventsPage() {
  return (
    <PublicShell title="Events workforce support" description="Coordinate people and operational support for events.">
      <Card className="max-w-2xl p-6"><h2 className="font-bold text-[#123B75]">Available support areas</h2><ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-[#64748B]"><li>Volunteers and ushers</li><li>Registration workers</li><li>Event assistants</li><li>Preparation support</li><li>Workforce scheduling and coordination</li></ul></Card>
    </PublicShell>
  );
}
