import type { ButtonHTMLAttributes, ReactNode } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline";
};

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  const variants = {
    primary:
      "bg-[#155EEF] text-white hover:bg-[#123B75] border-[#155EEF]",
    secondary:
      "bg-[#EFF6FF] text-[#123B75] hover:bg-[#DBEAFE] border-[#EFF6FF]",
    outline:
      "bg-white text-[#155EEF] hover:bg-[#F8FAFC] border-[#E2E8F0]",
  };

  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center rounded-xl border px-5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#155EEF] disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
