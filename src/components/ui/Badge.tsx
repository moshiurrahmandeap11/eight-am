import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  variant?: "default" | "navy" | "lime" | "outline";
  className?: string;
}

export function Badge({ children, variant = "default", className }: BadgeProps) {
  const styles = {
    default: "bg-[var(--bg-secondary)] text-[var(--text-primary)] border border-[var(--border-color)]",
    navy: "bg-[#14232D] text-white",
    lime: "bg-[#CFFF04] text-[#14232D] font-semibold",
    outline: "border border-[var(--border-color)] text-[var(--text-secondary)]",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 text-[11px] uppercase tracking-wider",
        styles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
