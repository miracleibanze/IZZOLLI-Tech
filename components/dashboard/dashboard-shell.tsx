import Link from "next/link";
import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import { NotificationMenu } from "@/components/notifications/notification-menu";

export function DashboardShell({
  fullName,
  title,
  description,
  children,
}: {
  fullName: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-[#E2E8F0] bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="text-lg font-bold text-[#123B75]">
            IZZOLLI <span className="text-[#155EEF]">Tech</span>
          </Link>
          <nav className="flex items-center gap-2" aria-label="Account navigation">
            <NotificationMenu />
            <Link
              href="/home"
              className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-[#475569] hover:bg-[#F1F5F9] sm:inline-flex"
            >
              Public site
            </Link>
            <Link
              href="/account/change-password"
              className="min-h-10 inline-flex items-center rounded-lg px-3 text-sm font-semibold text-[#475569] hover:bg-[#F1F5F9]"
            >
              Password
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="text-sm font-semibold text-[#155EEF]">Welcome, {fullName}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A]">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#64748B]">
          {description}
        </p>
        <div className="mt-8">{children}</div>
      </section>
    </main>
  );
}
