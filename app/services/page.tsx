import Link from "next/link";
import { PublicShell } from "@/components/public/public-shell";
import { Card } from "@/components/ui/card";

export default function ServicesPage() {
  const services = [
    ["University admissions", "/admissions", "Application guidance and progress tracking."],
    ["Professional training", "/courses", "Structured courses and learning plans."],
    ["Business services", "/business", "Meetings, professional support, and hiring requests."],
    ["Events workforce", "/events", "Volunteers and event workforce coordination."],
    ["Careers", "/careers", "Public job and internship listings."],
  ] as const;
  return (
    <PublicShell title="Our services" description="Explore the service areas currently available from IZZOLLI Tech.">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map(([title, href, description]) => (
          <Link key={href} href={href}><Card className="h-full p-6 transition-colors hover:border-[#93B4F8]"><h2 className="font-bold text-[#123B75]">{title}</h2><p className="mt-3 text-sm leading-7 text-[#64748B]">{description}</p></Card></Link>
        ))}
      </div>
    </PublicShell>
  );
}
