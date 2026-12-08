"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["homepage", latestPage],
    queryFn: () => homepageService.getPublic(latestPage, 12),
  });

  useEffect(() => {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5362/api/v1";
    const es = new EventSource(`${apiBase}/events/stream`);
    es.addEventListener("homepage_updated", () => {
      queryClient.invalidateQueries({ queryKey: ["homepage"] });
    });
    return () => es.close();
  }, [queryClient]);

  const breakingTr = data?.breakingNews
    ? pickTranslation(data.breakingNews.translations, locale)
    : null;

  const leadStory = data?.leadStory ?? null;
  const secondaryPool = (
    data?.topStories.length ? data.topStories : data?.latestNews.items || []
  ).filter((s) => s.id !== leadStory?.id);

  // BBC-style 3-column top grid: balanced left (up to 2), center lead, right (up to 4)
  const leftColumnStories =
    secondaryPool.length === 2 ? secondaryPool.slice(0, 1) : secondaryPool.slice(0, 2);
  const rightColumnStories =
    secondaryPool.length === 2 ? secondaryPool.slice(1, 2) : secondaryPool.slice(2, 6);
  const usedIds = new Set([
    ...(leadStory ? [leadStory.id] : []),
    ...leftColumnStories.map((s) => s.id),
    ...rightColumnStories.map((s) => s.id),
  ]);
  const remainingLatest = (data?.latestNews.items || []).filter((s) => !usedIds.has(s.id));

  return (
    <div className="pb-14">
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
            <div className="space-y-4 lg:col-span-3">
              <Skeleton className="h-52" />
              <Skeleton className="h-52" />
            </div>
            <Skeleton className="h-[440px] lg:col-span-6" />
            <div className="space-y-4 lg:col-span-3">
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
              <Skeleton className="h-24" />
            </div>
          </div>
        ) : !leadStory && (data?.latestNews.items.length ?? 0) === 0 ? (
          <div className="border border-[var(--border-color)] p-10 text-center text-sm text-[var(--text-secondary)]">
            {t("noStories")}
          </div>
        ) : (
          <div className="space-y-10">
            {/* BBC-Style 3-Column Hero Front Page Grid */}
            <section className="grid grid-cols-1 gap-6 border-b border-[var(--border-color)] pb-10 lg:grid-cols-12">
              {/* Left Column: 2 Visual Stories */}
              {leftColumnStories.length > 0 ? (
                <div className="order-2 flex flex-col gap-6 lg:order-1 lg:col-span-3">
                  {leftColumnStories.map((story) => (
                    <ArticleCard key={story.id} article={story} />
                  ))}
                </div>
              ) : null}

              {/* Center Column: Primary Lead Story */}
              <div
                className={
                  leftColumnStories.length > 0 && rightColumnStories.length > 0
                    ? "order-1 lg:order-2 lg:col-span-6"
                    : leftColumnStories.length > 0 || rightColumnStories.length > 0
                      ? "order-1 lg:order-2 lg:col-span-6"
                      : "order-1 lg:col-span-8 lg:col-start-3"
                }
              >
                {leadStory ? <ArticleCard article={leadStory} variant="lead" /> : null}
              </div>

              {/* Right Column: Compact Text Stories */}
              {rightColumnStories.length > 0 ? (
                <div className="order-3 lg:col-span-3">
                  {rightColumnStories.map((story) => (
                    <ArticleCard key={story.id} article={story} variant="compact" />
                  ))}
                </div>
              ) : null}
            </section>

            {/* Editor's Picks & Most Read */}
            {(data?.editorsPicks.length || data?.mostRead.items.length) ? (
              <section className="grid grid-cols-1 gap-8 border-b border-[var(--border-color)] pb-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <h2 className="mb-5 border-t-2 border-[#14232D] pt-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                    {t("editorsPicks")}
                  </h2>
                  {data?.editorsPicks.length ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {data.editorsPicks.map((story) => (
                        <ArticleCard key={story.id} article={story} />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {(remainingLatest.length ? remainingLatest : data?.latestNews.items || [])
                        .slice(0, 3)
                        .map((story) => (
                          <ArticleCard key={story.id} article={story} />
                        ))}
                    </div>
                  )}
                </div>

                <div className="lg:col-span-4 lg:border-l lg:border-[var(--border-color)] lg:pl-6">
                  <h2 className="mb-4 border-t-2 border-[#14232D] pt-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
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
                <h2 className="mb-5 border-t-2 border-[#14232D] pt-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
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
            {remainingLatest.length > 0 ? (
              <section>
                <h2 className="mb-5 border-t-2 border-[#14232D] pt-2 text-xs font-bold uppercase tracking-wider dark:border-[#CFFF04]">
                  {t("latestNews")}
                </h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {remainingLatest.map((story) => (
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
            ) : null}
          </div>
        )}
      </Container>
    </div>
  );
}
