"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, X } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { ThemeSwitcher } from "./ThemeSwitcher";
import { categoryService } from "@/services/category.service";
import { pickLocalizedName } from "@/lib/locale";
import { usePermission } from "@/hooks/usePermission";
import { useAuth } from "@/components/providers/AuthProvider";

export function Header() {
  const t = useTranslations();
  const locale = useLocale();
  const { user, can } = usePermission();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories", "public"],
    queryFn: () => categoryService.listPublic(false),
  });

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-color)] bg-[var(--bg-primary)]">
      {/* Top Masthead Bar */}
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation"
            className="p-1.5 text-[var(--text-primary)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link href={`/${locale}`} className="flex flex-col">
            <span className="font-editorial text-xl sm:text-2xl font-black tracking-tight text-[var(--text-primary)]">
              {t("brand.name")}
            </span>
            <span className="hidden sm:block text-[11px] text-[var(--text-secondary)]">
              {t("brand.tagline")}
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href={`/${locale}/search`}
            aria-label={t("nav.search")}
            className="inline-flex h-8 items-center gap-1.5 border border-[var(--border-color)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t("nav.search")}</span>
          </Link>

          <LanguageSwitcher />
          <ThemeSwitcher />

          {user ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link href={`/${locale}/dashboard`}>
                <Button variant="outline" size="sm">
                  {can("article:review") || can("user:manage_roles")
                    ? t("nav.admin")
                    : can("article:create_draft")
                      ? t("nav.newsroom")
                      : t("nav.dashboard")}
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => logout()}>
                {t("nav.signOut")}
              </Button>
            </div>
          ) : (
            <Link href={`/${locale}/login`} className="hidden sm:inline-flex">
              <Button variant="primary" size="sm">
                {t("nav.signIn")}
              </Button>
            </Link>
          )}
        </div>
      </Container>

      {/* Desktop Category Navigation */}
      <nav
        aria-label="Main sections"
        className="hidden border-t border-[var(--border-color)] bg-[#14232D] text-white lg:block"
      >
        <Container className="flex items-center gap-6 overflow-x-auto py-2.5 text-xs font-semibold uppercase tracking-wider">
          <Link href={`/${locale}`} className="shrink-0 hover:text-[#CFFF04] transition-colors">
            {t("nav.home")}
          </Link>
          <Link
            href={`/${locale}/search?sort=latest`}
            className="shrink-0 hover:text-[#CFFF04] transition-colors"
          >
            {t("nav.latest")}
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${locale}/category/${cat.slug}`}
              className="shrink-0 hover:text-[#CFFF04] transition-colors"
            >
              {pickLocalizedName(cat, locale)}
            </Link>
          ))}
        </Container>
      </nav>

      {/* Mobile Slide-down Navigation */}
      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[var(--border-color)] bg-[var(--bg-primary)] lg:hidden"
          >
            <Container className="flex flex-col gap-2 py-4 text-sm font-medium">
              <Link href={`/${locale}`} onClick={() => setMobileOpen(false)} className="py-1.5">
                {t("nav.home")}
              </Link>
              <Link
                href={`/${locale}/search?sort=latest`}
                onClick={() => setMobileOpen(false)}
                className="py-1.5"
              >
                {t("nav.latest")}
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/${locale}/category/${cat.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5"
                >
                  {pickLocalizedName(cat, locale)}
                </Link>
              ))}
              <div className="mt-2 border-t border-[var(--border-color)] pt-3 flex items-center gap-2">
                {user ? (
                  <>
                    <Link href={`/${locale}/dashboard`} onClick={() => setMobileOpen(false)}>
                      <Button variant="primary" size="sm">
                        {t("nav.dashboard")}
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                    >
                      {t("nav.signOut")}
                    </Button>
                  </>
                ) : (
                  <Link href={`/${locale}/login`} onClick={() => setMobileOpen(false)}>
                    <Button variant="primary" size="sm">
                      {t("nav.signIn")}
                    </Button>
                  </Link>
                )}
              </div>
            </Container>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
