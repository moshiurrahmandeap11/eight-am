import type { Metadata } from "next";
import { buildCanonicalAndAlternates, fetchSeoApi, SITE_URL } from "@/lib/seo";
import { HomePageClient } from "./HomePageClient";

interface PublicSettings {
  siteTitle?: string;
  taglineEn?: string;
  taglineRu?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const settings = await fetchSeoApi<PublicSettings>("/admin/settings/public", 300);
  const siteTitle = settings?.siteTitle || "STNN reports";
  const tagline =
    locale === "ru"
      ? settings?.taglineRu || "Мир глазами студенческой журналистики."
      : settings?.taglineEn || "The World, Through Student Journalism.";

  return {
    title: `${siteTitle} — ${tagline}`,
    description: tagline,
    alternates: buildCanonicalAndAlternates("/", locale),
    openGraph: {
      type: "website",
      url: `${SITE_URL}/${locale}`,
      title: `${siteTitle} — ${tagline}`,
      description: tagline,
      locale: locale === "ru" ? "ru_RU" : "en_US",
      siteName: siteTitle,
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteTitle} — ${tagline}`,
      description: tagline,
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const settings = await fetchSeoApi<PublicSettings>("/admin/settings/public", 300);
  const siteTitle = settings?.siteTitle || "STNN reports";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "NewsMediaOrganization",
        name: siteTitle,
        url: `${SITE_URL}/${locale}`,
        description:
          locale === "ru"
            ? settings?.taglineRu || "Мир глазами студенческой журналистики."
            : settings?.taglineEn || "The World, Through Student Journalism.",
      },
      {
        "@type": "WebSite",
        name: siteTitle,
        url: `${SITE_URL}/${locale}`,
        potentialAction: {
          "@type": "SearchAction",
          target: `${SITE_URL}/${locale}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HomePageClient />
    </>
  );
}
