import type { ReactNode } from "react";

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#CBD5E1] px-6 py-12 text-center">
      <h2 className="text-lg font-semibold text-[#0F172A]">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#64748B]">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
