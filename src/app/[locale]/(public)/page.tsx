"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { homepageService } from "@/services/homepage.service";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { ArticleCard } from "@/components/shared/ArticleCard";
import { pickTranslation } from "@/lib/locale";

export default function HomePage() {
  const t = useTranslations("home");
  const locale = useLocale();
  const [latestPage, setLatestPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["homepage", latestPage],
    queryFn: () => homepageService.getPublic(latestPage, 10),
  });

  const breakingTr = data?.breakingNews
    ? pickTranslation(data.breakingNews.translations, locale)
    : null;

  return (
    <div className="pb-12">
      {/* Breaking News Banner */}
      {data?.breakingNews && breakingTr ? (
        <div className="border-b border-[var(--border-color)] bg-[#14232D] text-white">
          <Container className="flex flex-wrap items-center gap-3 py-2.5 text-xs sm:text-sm">
            <span className="bg-[#CFFF04] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#14232D]">
              {t("breaking")}
            </span>
            <Link
              href={`/${locale}/articles/${data.breakingNews.slug}`}
              className="font-semibold hover:underline"
            >
              {breakingTr.headline}
            </Link>
          </Container>
        </div>
      ) : null}

      <Container className="pt-6 sm:pt-8">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <Skeleton className="h-96 lg:col-span-8" />
            <Skeleton className="h-96 lg:col-span-4" />
          </div>
        ) : !data?.leadStory && (data?.latestNews.items.length ?? 0) === 0 ? (
          <div className="border border-[var(--border-color)] p-10 text-center text-sm text-[var(--text-secondary)]">
            {t("noStories")}
          </div>
        ) : (
          <div className="space-y-12">
            {/* Lead Story + Top Stories */}
            <section className="grid grid-cols-1 gap-8 border-b border-[var(--border-color)] pb-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                {data?.leadStory ? <ArticleCard article={data.leadStory} variant="lead" /> : null}
              </div>
              <div className="lg:col-span-4 lg:border-l lg:border-[var(--border-color)] lg:pl-6">
                <h2 className="border-b-2 border-[#14232D] pb-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                  {t("topStories")}
                </h2>
                <div className="mt-2">
                  {(data?.topStories.length ? data.topStories : data?.latestNews.items.slice(1, 5) || []).map(
                    (story) => (
                      <ArticleCard key={story.id} article={story} variant="compact" />
                    )
                  )}
                </div>
              </div>
            </section>

            {/* Editor's Picks & Most Read */}
            {(data?.editorsPicks.length || data?.mostRead.items.length) ? (
              <section className="grid grid-cols-1 gap-8 border-b border-[var(--border-color)] pb-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <h2 className="mb-4 border-b-2 border-[#14232D] pb-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                    {t("editorsPicks")}
                  </h2>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                    {data?.editorsPicks.map((story) => (
                      <ArticleCard key={story.id} article={story} />
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-4 lg:border-l lg:border-[var(--border-color)] lg:pl-6">
                  <h2 className="mb-2 border-b-2 border-[#14232D] pb-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                    {t("mostRead")}
                  </h2>
                  <div>
                    {data?.mostRead.items.map((story) => (
                      <ArticleCard key={story.id} article={story} variant="compact" />
                    ))}
                  </div>
                </div>
              </section>
            ) : null}

            {/* Photo Stories */}
            {data?.photoStories.length ? (
              <section className="border-b border-[var(--border-color)] pb-10">
                <h2 className="mb-4 border-b-2 border-[#14232D] pb-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                  {t("photoStories")}
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {data.photoStories.map((story) => (
                    <ArticleCard key={story.id} article={story} />
                  ))}
                </div>
              </section>
            ) : null}

            {/* Latest News */}
            <section>
              <h2 className="mb-6 border-b-2 border-[#14232D] pb-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                {t("latestNews")}
              </h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data?.latestNews.items.map((story) => (
                  <ArticleCard key={story.id} article={story} />
                ))}
              </div>
              {data && data.latestNews.meta.page < data.latestNews.meta.totalPages ? (
                <div className="mt-8 flex justify-center">
                  <Button variant="outline" onClick={() => setLatestPage((p) => p + 1)}>
                    {t("loadMore")}
                  </Button>
                </div>
              ) : null}
            </section>
          </div>
        )}
      </Container>
    </div>
  );
}
