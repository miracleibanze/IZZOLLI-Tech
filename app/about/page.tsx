import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";

export default function AboutPage() {
  return (
    <PublicShell title="About IZZOLLI Tech" description="A single platform for coordinated education, professional, business, event workforce, and career services.">
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">One connected organization</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">IZZOLLI Tech presents admissions, training, business support, event workforce coordination, and careers as one coherent service experience.</p></Card>
        <Card className="p-6"><h2 className="font-bold text-[#123B75]">Transparent service scope</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">University information, course availability, prices, and official contact details are shown only when entered and verified by authorized administrators.</p></Card>
      </div>
    </PublicShell>
  );
}
