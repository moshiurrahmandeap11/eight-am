import type { Metadata } from "next";
import { buildCanonicalAndAlternates, fetchSeoApi, SITE_URL } from "@/lib/seo";
import { pickLocalizedName } from "@/lib/locale";
import { Category } from "@/types";
import { CategoryPageClient } from "./CategoryPageClient";

interface CategoryPayload {
  category: Category;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const payload = await fetchSeoApi<CategoryPayload>(`/categories/${slug}?page=1`, 180);
  if (!payload?.category) {
    return { title: "Section Not Found", robots: { index: false, follow: false } };
  }

  const name = pickLocalizedName(payload.category, locale);
  const desc =
    (locale === "ru" ? payload.category.descriptionRu : payload.category.descriptionEn) ||
    `${name} news and student journalism on STNN reports.`;

  return {
    title: name,
    description: desc,
    alternates: buildCanonicalAndAlternates(`/category/${slug}`, locale),
    openGraph: {
      type: "website",
      url: `${SITE_URL}/${locale}/category/${slug}`,
      title: `${name} | STNN reports`,
      description: desc,
      siteName: "STNN reports",
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const payload = await fetchSeoApi<CategoryPayload>(`/categories/${slug}?page=1`, 180);
  const name = payload?.category ? pickLocalizedName(payload.category, locale) : slug;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${name} — STNN reports`,
    url: `${SITE_URL}/${locale}/category/${slug}`,
    isPartOf: {
      "@type": "WebSite",
      name: "STNN reports",
      url: `${SITE_URL}/${locale}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CategoryPageClient />
    </>
  );
}
