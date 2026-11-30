import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "blue",
}: {
  children: ReactNode;
  tone?: "blue" | "orange" | "neutral";
}) {
  const tones = {
    blue: "bg-[#EFF6FF] text-[#123B75]",
    orange: "bg-[#FFF7ED] text-[#9A4D00]",
    neutral: "bg-[#F1F5F9] text-[#475569]",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
