"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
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
  const pathname = usePathname();
  const router = useRouter();
  const { user, can } = usePermission();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState("");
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
      {/* Top Masthead Bar (Left logo, centered wide search on desktop, right controls) */}
      <Container className="flex h-14 items-center justify-between gap-2 sm:h-16 sm:gap-4 lg:grid lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-6">
        {/* Left: Mobile hamburger + Brand Logo */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle navigation"
            className="p-1.5 text-[var(--text-primary)] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <Link
            href={`/${locale}`}
            className="flex shrink-0 items-center dark:bg-white dark:px-1.5 dark:py-0.5"
            aria-label="STNN reports"
          >
            <Image
              src="/logo.jpg"
              alt="STNN reports"
              width={2000}
              height={666}
              priority
              className="h-7 w-auto object-contain sm:h-8"
            />
          </Link>
        </div>

        {/* Center: Wide Search Bar on Desktop */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const q = mobileSearch.trim();
            router.push(q ? `/${locale}/search?q=${encodeURIComponent(q)}` : `/${locale}/search`);
          }}
          className="hidden lg:flex lg:mx-auto lg:w-full lg:max-w-md xl:max-w-lg min-w-0 items-center border border-[var(--border-color)] bg-[var(--bg-secondary)] focus-within:border-[#14232D] dark:focus-within:border-[#CFFF04]"
        >
          <input
            type="search"
            value={mobileSearch}
            onChange={(e) => setMobileSearch(e.target.value)}
            placeholder={`${t("nav.search")}...`}
            className="w-full bg-transparent px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
          />
          <button
            type="submit"
            aria-label={t("nav.search")}
            className="px-3.5 py-2 text-[var(--text-primary)] hover:opacity-75 cursor-pointer"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>

        {/* Right: Locale, Theme & Profile/Auth */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <Link
            href={`/${locale}/search`}
            aria-label={t("nav.search")}
            className="hidden sm:inline-flex lg:hidden h-8 shrink-0 items-center gap-1.5 whitespace-nowrap border border-[var(--border-color)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t("nav.search")}</span>
          </Link>

          <div className="hidden sm:flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeSwitcher />
          </div>

          {user ? (
            <div ref={profileMenuRef} className="relative">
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
            <div className="flex shrink-0 items-center gap-1.5">
              <Link href={`/${locale}/register`} className="hidden sm:inline-flex shrink-0">
                <Button variant="primary" size="sm" className="whitespace-nowrap">
                  {t("auth.register")}
                </Button>
              </Link>
              <Link href={`/${locale}/login`} className="shrink-0">
                <Button variant="ghost" size="sm" className="whitespace-nowrap">
                  {t("nav.signIn")}
                </Button>
              </Link>
            </div>
          )}
        </div>
      </Container>

      {/* Desktop Category Navigation (BBC-inspired clean centered bar with fluid tab indicator) */}
      <nav
        aria-label="Main sections"
        className="hidden border-t border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)] lg:block"
      >
        <Container className="overflow-x-auto">
          <div className="mx-auto flex w-max min-w-full items-center justify-center gap-6 text-[13px] font-semibold">
          {[
            { href: `/${locale}`, label: t("nav.home"), active: pathname === `/${locale}` },
            {
              href: `/${locale}/search?sort=latest`,
              label: t("nav.latest"),
              active: pathname === `/${locale}/search`,
            },
            ...categories.map((cat) => {
              const href = `/${locale}/category/${cat.slug}`;
              return {
                href,
                label: pickLocalizedName(cat, locale),
                active: pathname === href,
              };
            }),
          ].map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative shrink-0 py-2.5 transition-colors duration-150 ${
                tab.active
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span className="relative z-10">{tab.label}</span>
              {tab.active ? (
                <motion.span
                  layoutId="header-nav-underline"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#14232D] dark:bg-[#CFFF04]"
                />
              ) : null}
            </Link>
          ))}
          </div>
        </Container>
      </nav>

      {/* Mobile Left-to-Right Slide-Over Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-[var(--border-color)] bg-[var(--bg-primary)] shadow-xl"
            >
              <div className="flex h-14 items-center justify-between border-b border-[var(--border-color)] px-4">
                <Link
                  href={`/${locale}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center dark:bg-white dark:px-1.5 dark:py-0.5"
                  aria-label="STNN reports"
                >
                  <Image
                    src="/logo.jpg"
                    alt="STNN reports"
                    width={2000}
                    height={666}
                    className="h-6 w-auto object-contain"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="p-1.5 text-[var(--text-primary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Search Field inside Hamburger Drawer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const q = mobileSearch.trim();
                    setMobileOpen(false);
                    router.push(q ? `/${locale}/search?q=${encodeURIComponent(q)}` : `/${locale}/search`);
                  }}
                  className="flex items-center border border-[var(--border-color)] bg-[var(--bg-secondary)] focus-within:border-[#14232D] dark:focus-within:border-[#CFFF04]"
                >
                  <input
                    type="search"
                    value={mobileSearch}
                    onChange={(e) => setMobileSearch(e.target.value)}
                    placeholder={`${t("nav.search")}...`}
                    className="w-full bg-transparent px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label={t("nav.search")}
                    className="px-3 py-2 text-[var(--text-primary)] hover:opacity-75 cursor-pointer"
                  >
                    <Search className="h-4 w-4" />
                  </button>
                </form>

                {/* Navigation Links */}
                <nav className="flex flex-col divide-y divide-[var(--border-color)] text-sm font-semibold">
                  <Link
                    href={`/${locale}`}
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-[var(--text-primary)]"
                  >
                    {t("nav.home")}
                  </Link>
                  <Link
                    href={`/${locale}/search?sort=latest`}
                    onClick={() => setMobileOpen(false)}
                    className="py-2.5 text-[var(--text-primary)]"
                  >
                    {t("nav.latest")}
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat.id}
                      href={`/${locale}/category/${cat.slug}`}
                      onClick={() => setMobileOpen(false)}
                      className="py-2.5 text-[var(--text-primary)]"
                    >
                      {pickLocalizedName(cat, locale)}
                    </Link>
                  ))}
                </nav>
              </div>

              {/* Drawer Footer: Locale, Theme & Account */}
              <div className="border-t border-[var(--border-color)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <LanguageSwitcher />
                  <ThemeSwitcher />
                </div>
                <div className="flex flex-wrap items-center gap-2">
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
                    <>
                      <Link href={`/${locale}/register`} onClick={() => setMobileOpen(false)}>
                        <Button variant="primary" size="sm">
                          {t("auth.register")}
                        </Button>
                      </Link>
                      <Link href={`/${locale}/login`} onClick={() => setMobileOpen(false)}>
                        <Button variant="outline" size="sm">
                          {t("nav.signIn")}
                        </Button>
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
