"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const LOCALES = [
  { code: "en", label: "EN" },
  { code: "ru", label: "RU" },
] as const;

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (target: string) => {
    if (target === locale) return;
    const segments = pathname.split("/");
    if (segments[1] === "en" || segments[1] === "ru") {
      segments[1] = target;
      router.push(segments.join("/") || `/${target}`);
    } else {
      router.push(`/${target}${pathname}`);
    }
  };

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "relative inline-flex items-center border border-[var(--border-color)] bg-[var(--bg-secondary)] p-0.5",
        className
      )}
    >
      {LOCALES.map((item) => {
        const active = locale === item.code;
        return (
          <button
            key={item.code}
            type="button"
            onClick={() => switchLocale(item.code)}
            className={cn(
              "relative z-10 px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer",
              active
                ? "text-white dark:text-[#14232D]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {active ? (
              <motion.span
                layoutId="langSwitchPill"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
                className="absolute inset-0 -z-10 bg-[#14232D] dark:bg-[#CFFF04]"
              />
            ) : null}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
