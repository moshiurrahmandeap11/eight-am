"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { DashboardSidebar } from "@/components/shared/DashboardSidebar";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ThemeSwitcher } from "@/components/shared/ThemeSwitcher";
import { usePermission } from "@/hooks/usePermission";
import { useAuth } from "@/components/providers/AuthProvider";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isLoading, isAuthenticated } = usePermission();
  const { logout } = useAuth();
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/${locale}/login`);
    }
  }, [isLoading, isAuthenticated, locale, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[#14232D] border-t-transparent dark:border-[#CFFF04]" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-secondary)]">
      {/* Desktop Dedicated Sidebar */}
      <div className="hidden lg:block lg:sticky lg:top-0 lg:h-screen">
        <DashboardSidebar />
      </div>

      {/* Mobile Slide-Over Sidebar */}
      <AnimatePresence>
        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50"
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative z-10 h-full"
            >
              <DashboardSidebar onNavigate={() => setMobileMenuOpen(false)} />
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Main Dedicated Workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[var(--border-color)] bg-[var(--bg-primary)] px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((p) => !p)}
              aria-label="Toggle workspace menu"
              className="p-1.5 text-[var(--text-primary)] lg:hidden cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {user?.displayName}
              </span>
              {user?.roles[0] ? (
                <Badge variant="outline" className="hidden sm:inline-flex">
                  {user.roles[0]}
                </Badge>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <LanguageSwitcher />
            <ThemeSwitcher />
            <Link
              href={`/${locale}`}
              className="hidden sm:inline-flex items-center gap-1 border border-[var(--border-color)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
            >
              <span>{t("viewSite")}</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                await logout();
                router.push(`/${locale}/login`);
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{t("signOut")}</span>
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <div className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 sm:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
