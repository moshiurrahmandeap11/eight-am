import type { Metadata } from "next";
import { buildCanonicalAndAlternates, fetchSeoApi, SITE_URL } from "@/lib/seo";
import { PolicyPageClient } from "./PolicyPageClient";

interface PolicyData {
  slug: string;
  titleEn: string;
  titleRu: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const policy = await fetchSeoApi<PolicyData>(`/admin/policies/${slug}`, 600);
  const title = policy ? (locale === "ru" ? policy.titleRu : policy.titleEn) : slug;

  return {
    title,
    alternates: buildCanonicalAndAlternates(`/policies/${slug}`, locale),
    openGraph: {
      type: "website",
      url: `${SITE_URL}/${locale}/policies/${slug}`,
      title: `${title} | STNN reports`,
    },
  };
}

export default function PolicyPage() {
  return <PolicyPageClient />;
}
