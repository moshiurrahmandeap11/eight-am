"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Container } from "@/components/ui/Container";
import { BrandLogo } from "./BrandLogo";

const POLICY_LINKS = [
  { slug: "about", key: "about" },
  { slug: "contact", key: "contact" },
  { slug: "editorial-policy", key: "editorialPolicy" },
  { slug: "corrections", key: "corrections" },
  { slug: "privacy", key: "privacy" },
  { slug: "terms", key: "terms" },
  { slug: "comment-policy", key: "commentPolicy" },
] as const;

export function Footer() {
  const t = useTranslations("footer");
  const brand = useTranslations("brand");
  const locale = useLocale();

  return (
    <footer className="mt-16 border-t border-[var(--border-color)] bg-[#14232D] text-white">
      <Container className="py-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <Link href={`/${locale}`} aria-label="STNN reports" className="inline-block">
              <BrandLogo size="md" onDarkBg />
            </Link>
            <p className="mt-2 text-xs text-zinc-300">{brand("tagline")}</p>
          </div>
          <nav aria-label="Footer policies" className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-300">
            {POLICY_LINKS.map((item) => (
              <Link
                key={item.slug}
                href={`/${locale}/policies/${item.slug}`}
                className="hover:text-[#CFFF04] transition-colors"
              >
                {t(item.key)}
              </Link>
            ))}
          </nav>
        </div>
        <div className="mt-8 flex flex-col gap-2 border-t border-white/15 pt-6 text-xs text-zinc-400 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} {t("copyright")}
          </span>
          <span>
            Crafted by{" "}
            <a
              href="https://moshiur.pro"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 underline decoration-white/25 underline-offset-4 hover:text-[#CFFF04] transition-colors"
            >
              Moshiur
            </a>
          </span>
        </div>
      </Container>
    </footer>
  );
}
