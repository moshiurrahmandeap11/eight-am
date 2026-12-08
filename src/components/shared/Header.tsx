"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Search, User, X } from "lucide-react";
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
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setProfileMenuOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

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
            <div ref={profileMenuRef} className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((p) => !p)}
                aria-label="Account menu"
                aria-expanded={profileMenuOpen}
                className="relative flex h-8 w-8 items-center justify-center overflow-hidden border border-[var(--border-color)] bg-[#14232D] text-white transition-colors hover:bg-black dark:bg-[#CFFF04] dark:text-[#14232D] cursor-pointer"
              >
                {user.profile?.portraitUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.profile.portraitUrl}
                    alt={user.displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-4 w-4" />
                )}
              </button>

              <AnimatePresence>
                {profileMenuOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 top-full z-50 mt-2 w-56 border border-[var(--border-color)] bg-[var(--bg-primary)] shadow-lg"
                  >
                    <div className="border-b border-[var(--border-color)] px-3.5 py-2.5">
                      <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                        {user.displayName}
                      </p>
                      <p className="truncate text-xs text-[var(--text-secondary)]">
                        {user.email}
                      </p>
                    </div>
                    <div className="py-1 text-sm">
                      <Link
                        href={`/${locale}/dashboard`}
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-3.5 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                      >
                        {can("article:review") || can("user:manage_roles")
                          ? t("nav.admin")
                          : can("article:create_draft")
                            ? t("nav.newsroom")
                            : t("nav.dashboard")}
                      </Link>
                      <Link
                        href={`/${locale}/dashboard/bookmarks`}
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-3.5 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                      >
                        Bookmarks
                      </Link>
                      <Link
                        href={`/${locale}/dashboard/profile`}
                        onClick={() => setProfileMenuOpen(false)}
                        className="block px-3.5 py-2 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                      >
                        Profile & Security
                      </Link>
                    </div>
                    <div className="border-t border-[var(--border-color)] py-1">
                      <button
                        type="button"
                        onClick={async () => {
                          setProfileMenuOpen(false);
                          await logout();
                        }}
                        className="block w-full px-3.5 py-2 text-left text-sm text-red-600 hover:bg-[var(--bg-secondary)] cursor-pointer"
                      >
                        {t("nav.signOut")}
                      </button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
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
