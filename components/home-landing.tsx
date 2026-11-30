import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  Laptop2,
  UsersRound,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function HomeLanding() {
  const services = [
    {
      icon: GraduationCap,
      title: "University admissions",
      description: "Request guidance and track university applications.",
      href: "/admissions",
    },
    {
      icon: Laptop2,
      title: "Professional learning",
      description: "Explore practical courses with structured modules.",
      href: "/courses",
    },
    {
      icon: BriefcaseBusiness,
      title: "Business services",
      description: "Request professional support, meetings, and talent.",
      href: "/business",
    },
    {
      icon: UsersRound,
      title: "Events workforce",
      description: "Coordinate volunteers and workers for events.",
      href: "/events",
    },
  ];

  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <nav
          className="mx-auto flex min-h-18 max-w-7xl items-center justify-between px-5 sm:px-8"
          aria-label="Public navigation"
        >
          <Link href="/" className="text-xl font-bold tracking-tight text-[#123B75]">
            IZZOLLI <span className="text-[#155EEF]">Tech</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] sm:block"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#123B75]"
            >
              Get started
            </Link>
          </div>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.12fr_0.88fr]">
          <div>
            <Badge tone="orange">One connected platform</Badge>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight text-[#0F172A] sm:text-5xl">
              Education, professional growth, and business support.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[#64748B]">
              IZZOLLI Tech helps students, professionals, businesses, and event
              organizers coordinate the right service in one place.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/admissions"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#155EEF] px-5 text-sm font-semibold text-white hover:bg-[#123B75]"
              >
                Explore admissions
                <ArrowRight className="ml-2 size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-5 text-sm font-semibold text-[#155EEF] hover:bg-[#F8FAFC]"
              >
                Browse courses
              </Link>
            </div>
          </div>

          <Card className="p-6 sm:p-8">
            <p className="text-sm font-semibold text-[#155EEF]">Platform services</p>
            <h2 className="mt-2 text-2xl font-bold text-[#0F172A]">
              One account for your services
            </h2>
            <div className="mt-6 space-y-3">
              {services.map((service) => (
                <Link
                  key={service.title}
                  href={service.href}
                  className="flex items-start gap-4 rounded-xl border border-transparent p-3 transition-colors hover:border-[#E2E8F0] hover:bg-[#F8FAFC]"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#155EEF]">
                    <service.icon className="size-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-[#0F172A]">
                      {service.title}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-[#64748B]">
                      {service.description}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </section>

      <section className="border-y border-[#E2E8F0] bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-12 sm:px-8 md:grid-cols-3">
          {[
            ["Admissions", "Browse university information and request assistance."],
            ["Training", "Enroll in approved courses and follow progress."],
            ["Services", "Coordinate business and event support."],
          ].map(([title, description]) => (
            <div key={title} className="px-2">
              <h2 className="font-bold text-[#123B75]">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-[#64748B]">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
