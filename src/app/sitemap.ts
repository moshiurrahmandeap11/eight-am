import type { MetadataRoute } from "next";
import { fetchSeoApi, SITE_URL } from "@/lib/seo";

interface SeoUrlsResponse {
  articles: { slug: string; updatedAt: string; publishedAt: string | null }[];
  categories: { slug: string; updatedAt: string }[];
  policies: { slug: string; updatedAt: string }[];
}

const LOCALES = ["en", "ru"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seoData = await fetchSeoApi<SeoUrlsResponse>("/admin/seo/urls", 120);
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    entries.push({
      url: `${SITE_URL}/${locale}`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 1.0,
      alternates: {
        languages: {
          en: `${SITE_URL}/en`,
          ru: `${SITE_URL}/ru`,
        },
      },
    });

    entries.push({
      url: `${SITE_URL}/${locale}/search`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.7,
      alternates: {
        languages: {
          en: `${SITE_URL}/en/search`,
          ru: `${SITE_URL}/ru/search`,
        },
      },
    });

    for (const cat of seoData?.categories || []) {
      entries.push({
        url: `${SITE_URL}/${locale}/category/${cat.slug}`,
        lastModified: new Date(cat.updatedAt),
        changeFrequency: "hourly",
        priority: 0.85,
        alternates: {
          languages: {
            en: `${SITE_URL}/en/category/${cat.slug}`,
            ru: `${SITE_URL}/ru/category/${cat.slug}`,
          },
        },
      });
    }

    for (const art of seoData?.articles || []) {
      entries.push({
        url: `${SITE_URL}/${locale}/articles/${art.slug}`,
        lastModified: new Date(art.updatedAt || art.publishedAt || now),
        changeFrequency: "daily",
        priority: 0.9,
        alternates: {
          languages: {
            en: `${SITE_URL}/en/articles/${art.slug}`,
            ru: `${SITE_URL}/ru/articles/${art.slug}`,
          },
        },
      });
    }

    for (const pol of seoData?.policies || []) {
      entries.push({
        url: `${SITE_URL}/${locale}/policies/${pol.slug}`,
        lastModified: new Date(pol.updatedAt),
        changeFrequency: "monthly",
        priority: 0.4,
        alternates: {
          languages: {
            en: `${SITE_URL}/en/policies/${pol.slug}`,
            ru: `${SITE_URL}/ru/policies/${pol.slug}`,
          },
        },
      });
    }
  }

  return entries;
}
