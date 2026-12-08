import { ArticleTranslation } from "@/types";

export const pickTranslation = (
  translations: ArticleTranslation[] = [],
  locale: string
): ArticleTranslation | undefined => {
  const target = locale.toUpperCase() === "RU" ? "RU" : "EN";
  return (
    translations.find((t) => t.locale === target) ||
    translations[0]
  );
};

export const pickLocalizedName = (
  item: { nameEn: string; nameRu: string } | undefined | null,
  locale: string
): string => {
  if (!item) return "";
  return locale.toUpperCase() === "RU" ? item.nameRu : item.nameEn;
};

export const formatNewsDate = (dateStr?: string | null, locale = "en"): string => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return new Intl.DateTimeFormat(locale === "ru" ? "ru-RU" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export const formatRelativeNewsTime = (dateStr?: string | null, locale = "en"): string => {
  if (!dateStr) return "";
  const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(locale === "ru" ? "ru" : "en", { numeric: "auto" });

  if (diffSec < 60) return rtf.format(-Math.max(1, diffSec), "second");
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return rtf.format(-diffMin, "minute");
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return rtf.format(-diffHr, "hour");
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return rtf.format(-diffDay, "day");
  return formatNewsDate(dateStr, locale);
};
