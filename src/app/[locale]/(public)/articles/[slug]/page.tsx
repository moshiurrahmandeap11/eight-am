import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { buildCanonicalAndAlternates, fetchSeoApi, SITE_URL } from "@/lib/seo";
import { pickLocalizedName, pickTranslation } from "@/lib/locale";
import { Article } from "@/types";
import { ArticleDetailClient } from "./ArticleDetailClient";

interface PublicArticlePayload {
  article?: Article;
  redirectToSlug?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const payload = await fetchSeoApi<PublicArticlePayload>(`/articles/public/${slug}`, 120);
  const article = payload?.article;

  if (!article) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: false },
    };
  }

  const tr = pickTranslation(article.translations, locale);
  const title = tr?.seoTitle || tr?.headline || article.slug;
  const description = tr?.seoDescription || tr?.standfirst || "";
  const canonicalUrl = `${SITE_URL}/${locale}/articles/${article.slug}`;
  const ogImage = article.heroMedia?.url;
  const authors = [
    ...(article.primaryAuthor?.displayName ? [article.primaryAuthor.displayName] : []),
    ...(article.coAuthors?.map((c) => c.user.displayName) || []),
  ];

  return {
    title,
    description,
    alternates: buildCanonicalAndAlternates(`/articles/${article.slug}`, locale),
    authors: authors.map((name) => ({ name })),
    openGraph: {
      type: "article",
      url: canonicalUrl,
      title,
      description,
      siteName: "STNN reports",
      locale: locale === "ru" ? "ru_RU" : "en_US",
      publishedTime: article.publishedAt || undefined,
      modifiedTime: article.updatedAt || article.publishedAt || undefined,
      section: article.category ? pickLocalizedName(article.category, locale) : undefined,
      authors,
      ...(ogImage ? { images: [{ url: ogImage, alt: title }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const payload = await fetchSeoApi<PublicArticlePayload>(`/articles/public/${slug}`, 120);

  if (payload?.redirectToSlug) {
    redirect(`/${locale}/articles/${payload.redirectToSlug}`);
  }

  const article = payload?.article;
  const tr = article ? pickTranslation(article.translations, locale) : null;
  const canonicalUrl = article ? `${SITE_URL}/${locale}/articles/${article.slug}` : `${SITE_URL}/${locale}`;

  const jsonLd =
    article && tr
      ? {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "NewsArticle",
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": canonicalUrl,
              },
              headline: tr.headline,
              description: tr.seoDescription || tr.standfirst,
              ...(article.heroMedia?.url ? { image: [article.heroMedia.url] } : {}),
              datePublished: article.publishedAt || undefined,
              dateModified: article.updatedAt || article.publishedAt || undefined,
              inLanguage: locale === "ru" ? "ru" : "en",
              author: [
                ...(article.primaryAuthor
                  ? [
                      {
                        "@type": "Person",
                        name: article.primaryAuthor.displayName,
                        url: `${SITE_URL}/${locale}/author/${article.primaryAuthor.id}`,
                      },
                    ]
                  : []),
                ...(article.coAuthors || []).map((c) => ({
                  "@type": "Person",
                  name: c.user.displayName,
                  url: `${SITE_URL}/${locale}/author/${c.user.id}`,
                })),
              ],
              publisher: {
                "@type": "NewsMediaOrganization",
                name: "STNN reports",
                url: SITE_URL,
              },
              ...(article.category
                ? { articleSection: pickLocalizedName(article.category, locale) }
                : {}),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                {
                  "@type": "ListItem",
                  position: 1,
                  name: "STNN reports",
                  item: `${SITE_URL}/${locale}`,
                },
                ...(article.category
                  ? [
                      {
                        "@type": "ListItem",
                        position: 2,
                        name: pickLocalizedName(article.category, locale),
                        item: `${SITE_URL}/${locale}/category/${article.category.slug}`,
                      },
                    ]
                  : []),
                {
                  "@type": "ListItem",
                  position: article.category ? 3 : 2,
                  name: tr.headline,
                  item: canonicalUrl,
                },
              ],
            },
          ],
        }
      : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <ArticleDetailClient />
    </>
  );
}
