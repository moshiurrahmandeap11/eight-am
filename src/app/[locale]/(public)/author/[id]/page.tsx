import type { Metadata } from "next";
import { buildCanonicalAndAlternates, fetchSeoApi, SITE_URL } from "@/lib/seo";
import { Article } from "@/types";
import { AuthorPortfolioClient } from "./AuthorPortfolioClient";

interface AuthorPayload {
  author?: Article["primaryAuthor"];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale, id } = await params;
  const payload = await fetchSeoApi<AuthorPayload>(`/articles/author/${id}`, 300);
  if (!payload?.author) {
    return { title: "Author Not Found", robots: { index: false, follow: false } };
  }

  const bio =
    (locale === "ru" ? payload.author.profile?.bioRu : payload.author.profile?.bioEn) ||
    `${payload.author.displayName} — contributor portfolio at STNN reports.`;

  return {
    title: payload.author.displayName,
    description: bio,
    alternates: buildCanonicalAndAlternates(`/author/${id}`, locale),
    openGraph: {
      type: "profile",
      url: `${SITE_URL}/${locale}/author/${id}`,
      title: `${payload.author.displayName} | STNN reports`,
      description: bio,
      ...(payload.author.profile?.portraitUrl
        ? { images: [{ url: payload.author.profile.portraitUrl }] }
        : {}),
    },
  };
}

export default async function AuthorPortfolioPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const payload = await fetchSeoApi<AuthorPayload>(`/articles/author/${id}`, 300);
  const jsonLd = payload?.author
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        mainEntity: {
          "@type": "Person",
          name: payload.author.displayName,
          url: `${SITE_URL}/${locale}/author/${id}`,
          ...(payload.author.profile?.roleTitle ? { jobTitle: payload.author.profile.roleTitle } : {}),
        },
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
      <AuthorPortfolioClient />
    </>
  );
}
