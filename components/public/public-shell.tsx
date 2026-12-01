import Link from "next/link";
import type { ReactNode } from "react";

const links = [
  ["Home", "/home"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Admissions", "/admissions"],
  ["Courses", "/courses"],
  ["Business", "/business"],
  ["Events", "/events"],
  ["Careers", "/careers"],
  ["Contact", "/contact"],
] as const;

export function PublicShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <nav className="mx-auto flex min-h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Public navigation">
          <Link href="/home" className="shrink-0 text-lg font-bold text-[#123B75]">
            IZZOLLI <span className="text-[#155EEF]">Tech</span>
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {links.map(([label, href]) => (
              <Link key={href} href={href} className="rounded-lg px-3 py-2 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC] hover:text-[#155EEF]">
                {label}
              </Link>
            ))}
          </div>
          <Link href="/login" className="inline-flex min-h-11 shrink-0 items-center rounded-xl bg-[#155EEF] px-4 text-sm font-semibold text-white hover:bg-[#123B75]">
            Login
          </Link>
        </nav>
      </header>
      <section className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-[#64748B]">{description}</p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">{children}</section>
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-8 text-sm text-[#64748B] sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>IZZOLLI Tech</p>
          <Link href="/contact" className="font-semibold text-[#155EEF]">Contact IZZOLLI Tech</Link>
        </div>
      </footer>
    </main>
  );
}
