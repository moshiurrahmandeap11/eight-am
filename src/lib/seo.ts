export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://news.moshiur.pro"
).replace(/\/$/, "");

export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://news-api.moshiur.pro/api/v1"
).replace(/\/$/, "");

export async function fetchSeoApi<T>(path: string, revalidate = 120): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { "x-seo-prefetch": "1" },
      next: { revalidate },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { success?: boolean; data?: T };
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export function buildCanonicalAndAlternates(pathWithoutLocale: string, locale: string) {
  const clean = pathWithoutLocale.startsWith("/") ? pathWithoutLocale : `/${pathWithoutLocale}`;
  const suffix = clean === "/" ? "" : clean;
  return {
    canonical: `${SITE_URL}/${locale}${suffix}`,
    languages: {
      en: `${SITE_URL}/en${suffix}`,
      ru: `${SITE_URL}/ru${suffix}`,
    },
  };
}
