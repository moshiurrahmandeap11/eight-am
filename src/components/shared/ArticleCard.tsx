"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Article } from "@/types";
import { formatNewsDate, pickLocalizedName, pickTranslation } from "@/lib/locale";
import { cn } from "@/lib/utils";

interface ArticleCardProps {
  article: Article;
  variant?: "default" | "lead" | "compact";
  className?: string;
}

export function ArticleCard({ article, variant = "default", className }: ArticleCardProps) {
  const locale = useLocale();
  const tr = pickTranslation(article.translations, locale);
  if (!tr) return null;

  const alt =
    locale.toUpperCase() === "RU"
      ? article.heroMedia?.altTextRu || tr.headline
      : article.heroMedia?.altTextEn || tr.headline;

  if (variant === "compact") {
    return (
      <article className={cn("group border-b border-[var(--border-color)] py-3 last:border-b-0", className)}>
        <Link href={`/${locale}/articles/${article.slug}`} className="block">
          {article.category ? (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              {pickLocalizedName(article.category, locale)}
            </span>
          ) : null}
          <h3 className="mt-0.5 font-editorial text-base font-bold leading-snug text-[var(--text-primary)] group-hover:underline">
            {tr.headline}
          </h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {article.primaryAuthor?.displayName} · {formatNewsDate(article.publishedAt, locale)}
          </p>
        </Link>
      </article>
    );
  }

  return (
    <article className={cn("group flex flex-col", className)}>
      <Link href={`/${locale}/articles/${article.slug}`} className="block overflow-hidden">
        {article.heroMedia?.url ? (
          <div
            className={cn(
              "relative w-full overflow-hidden bg-[var(--bg-secondary)]",
              variant === "lead" ? "aspect-[16/9]" : "aspect-[16/10]"
            )}
          >
            <Image
              src={article.heroMedia.url}
              alt={alt}
              fill
              sizes={variant === "lead" ? "(max-width: 1024px) 100vw, 60vw" : "(max-width: 768px) 100vw, 30vw"}
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : null}

        <div className="mt-3">
          {article.category ? (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#14232D] dark:text-[#CFFF04]">
              {pickLocalizedName(article.category, locale)}
            </span>
          ) : null}
          <h2
            className={cn(
              "mt-1 font-editorial font-bold leading-tight text-[var(--text-primary)] group-hover:underline",
              variant === "lead" ? "text-2xl sm:text-3xl lg:text-4xl" : "text-lg sm:text-xl"
            )}
          >
            {tr.headline}
          </h2>
          <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">{tr.standfirst}</p>
          <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
            {article.primaryAuthor?.displayName} · {formatNewsDate(article.publishedAt, locale)}
          </p>
        </div>
      </Link>
    </article>
  );
}
