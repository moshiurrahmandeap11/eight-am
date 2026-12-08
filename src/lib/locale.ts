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
