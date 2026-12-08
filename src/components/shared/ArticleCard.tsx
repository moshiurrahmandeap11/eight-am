"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import { Article } from "@/types";
import { formatRelativeNewsTime, pickLocalizedName, pickTranslation } from "@/lib/locale";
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

  const timeLabel = formatRelativeNewsTime(article.publishedAt, locale);
  const categoryLabel = article.category ? pickLocalizedName(article.category, locale) : "";

  if (variant === "compact") {
    return (
      <article className={cn("group border-b border-[var(--border-color)] py-3.5 first:pt-0 last:border-b-0", className)}>
        <Link href={`/${locale}/articles/${article.slug}`} className="block">
          <h3 className="font-editorial text-base font-bold leading-snug text-[var(--text-primary)] group-hover:underline">
            {tr.headline}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {tr.standfirst}
          </p>
          <p className="mt-2 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <span>{timeLabel}</span>
            {categoryLabel ? (
              <>
                <span className="text-[var(--border-color)]">|</span>
                <span>{categoryLabel}</span>
              </>
            ) : null}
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
              priority={variant === "lead"}
              sizes={
                variant === "lead"
                  ? "(max-width: 1024px) 100vw, 50vw"
                  : "(max-width: 768px) 100vw, 25vw"
              }
              className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        ) : null}

        <div className={cn(article.heroMedia?.url ? "mt-2.5" : "")}>
          <h2
            className={cn(
              "font-editorial font-bold leading-tight text-[var(--text-primary)] group-hover:underline",
              variant === "lead" ? "text-2xl sm:text-3xl lg:text-[2rem]" : "text-base sm:text-lg"
            )}
          >
            {tr.headline}
          </h2>
          <p
            className={cn(
              "mt-1.5 text-[var(--text-secondary)] leading-relaxed",
              variant === "lead" ? "text-sm sm:text-base line-clamp-3" : "text-xs sm:text-sm line-clamp-2"
            )}
          >
            {tr.standfirst}
          </p>
          <p className="mt-2.5 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
            <span>{timeLabel}</span>
            {categoryLabel ? (
              <>
                <span className="text-[var(--border-color)]">|</span>
                <span>{categoryLabel}</span>
              </>
            ) : null}
          </p>
        </div>
      </Link>
    </article>
  );
}
