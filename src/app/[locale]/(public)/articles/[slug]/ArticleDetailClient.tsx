"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Bookmark, Heart, Share2 } from "lucide-react";
import { articleService } from "@/services/article.service";
import { communityService } from "@/services/community.service";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { CommentTree } from "@/components/shared/CommentTree";
import {
  formatNewsDate,
  formatRelativeNewsTime,
  pickLocalizedName,
  pickTranslation,
} from "@/lib/locale";
import { usePermission } from "@/hooks/usePermission";
import { getApiErrorMessage } from "@/lib/axios";

export function ArticleDetailClient() {
  const params = useParams<{ slug: string }>();
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("article");
  const { user } = usePermission();
  const queryClient = useQueryClient();
  const [highlightEngagement, setHighlightEngagement] = useState(false);

  const queryKey = ["article", "public", params.slug];
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => articleService.getPublicBySlug(params.slug),
  });

  useEffect(() => {
    if (data?.redirectToSlug) {
      router.replace(`/${locale}/articles/${data.redirectToSlug}`);
    }
  }, [data?.redirectToSlug, locale, router]);

  // Live SSE subscription for reactions & comments on this article
  const articleId = data?.article?.id;
  useEffect(() => {
    if (!articleId) return;
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5362/api/v1";
    const es = new EventSource(`${apiBase}/events/articles/${articleId}`);

    es.addEventListener("reaction_updated", (e) => {
      try {
        const payload = JSON.parse((e as MessageEvent).data) as { total: number };
        queryClient.setQueryData(queryKey, (old: any) =>
          old ? { ...old, reactionCount: payload.total } : old
        );
      } catch {}
    });

    es.addEventListener("comment_updated", () => {
      queryClient.invalidateQueries({ queryKey: ["comments", articleId] });
    });

    return () => {
      es.close();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [articleId, queryClient]);

  useEffect(() => {
    if (!articleId || typeof window === "undefined") return;
    if (window.location.hash === "#article-engagement") {
      const timer = setTimeout(() => {
        const el = document.getElementById("article-engagement");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          setHighlightEngagement(true);
          setTimeout(() => setHighlightEngagement(false), 2500);
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [articleId]);

  if (isLoading) {
    return (
      <Container className="py-8 max-w-4xl">
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-80 w-full mb-6" />
        <Skeleton className="h-40 w-full" />
      </Container>
    );
  }

  const article = data?.article;
  if (!article) {
    return (
      <Container className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Article not found.
      </Container>
    );
  }

  const tr = pickTranslation(article.translations, locale);
  if (!tr) return null;

  const alt =
    locale === "ru"
      ? article.heroMedia?.altTextRu || tr.headline
      : article.heroMedia?.altTextEn || tr.headline;
  const caption =
    locale === "ru" ? article.heroMedia?.captionRu : article.heroMedia?.captionEn;
  const isLiked = Boolean(data?.viewerState?.liked);
  const isBookmarked = Boolean(data?.viewerState?.bookmarked);

  const handleReact = async () => {
    if (!user) return toast.error(t("signInToComment"));
    const prevData = queryClient.getQueryData<any>(queryKey);
    const delta = isLiked ? -1 : 1;
    queryClient.setQueryData(queryKey, (old: any) =>
      old
        ? {
            ...old,
            reactionCount: Math.max(0, (old.reactionCount ?? 0) + delta),
            viewerState: { ...(old.viewerState || {}), liked: !isLiked },
          }
        : old
    );
    try {
      const res = await communityService.toggleReaction({
        targetType: "ARTICLE",
        targetId: article.id,
        reactionType: "LIKE",
      });
      queryClient.setQueryData(queryKey, (old: any) =>
        old
          ? {
              ...old,
              reactionCount: res.total,
              viewerState: { ...(old.viewerState || {}), liked: res.action === "added" },
            }
          : old
      );
    } catch (err) {
      queryClient.setQueryData(queryKey, prevData);
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleBookmark = async () => {
    if (!user) return toast.error(t("signInToComment"));
    const prevData = queryClient.getQueryData<any>(queryKey);
    queryClient.setQueryData(queryKey, (old: any) =>
      old
        ? {
            ...old,
            viewerState: { ...(old.viewerState || {}), bookmarked: !isBookmarked },
          }
        : old
    );
    try {
      const res = await communityService.toggleBookmark(article.id);
      queryClient.setQueryData(queryKey, (old: any) =>
        old
          ? {
              ...old,
              viewerState: { ...(old.viewerState || {}), bookmarked: res.bookmarked },
            }
          : old
      );
      toast.success(res.bookmarked ? "Saved to bookmarks" : "Removed from bookmarks");
    } catch (err) {
      queryClient.setQueryData(queryKey, prevData);
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleShare = async () => {
    const url = `${window.location.origin}/${locale}/articles/${article.slug}`;
    if (navigator.share) {
      await navigator.share({ title: tr.headline, url }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(url);
      toast.success("Canonical link copied");
    }
  };

  return (
    <Container className="py-8">
      <div className="mx-auto max-w-3xl">
        {/* Breadcrumb & Category */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Link href={`/${locale}`} className="hover:underline">
            STNN reports
          </Link>
          <span>/</span>
          {article.category ? (
            <Link
              href={`/${locale}/category/${article.category.slug}`}
              className="font-semibold uppercase tracking-wider text-[#14232D] dark:text-[#CFFF04] hover:underline"
            >
              {pickLocalizedName(article.category, locale)}
            </Link>
          ) : null}
          {article.subcategory ? (
            <>
              <span>/</span>
              <span>{pickLocalizedName(article.subcategory, locale)}</span>
            </>
          ) : null}
        </div>

        <h1 className="mt-3 font-editorial text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight text-[var(--text-primary)]">
          {tr.headline}
        </h1>
        <p className="mt-3 text-base sm:text-lg text-[var(--text-secondary)]">{tr.standfirst}</p>

        {/* Byline & Timing */}
        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[var(--border-color)] py-3 text-xs text-[var(--text-secondary)]">
          {article.primaryAuthor ? (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/${locale}/author/${article.primaryAuthor.id}`}
                className="font-bold text-[var(--text-primary)] hover:underline"
              >
                {article.primaryAuthor.displayName}
              </Link>
              {article.primaryAuthor.isVerifiedContributor ? (
                <Badge variant="lime">{t("verifiedContributor")}</Badge>
              ) : null}
              {(article.coAuthors || []).map((co) => (
                <span key={co.user.id}>
                  ·{" "}
                  <Link
                    href={`/${locale}/author/${co.user.id}`}
                    className="font-semibold text-[var(--text-primary)] hover:underline"
                  >
                    {co.user.displayName}
                  </Link>
                </span>
              ))}
            </div>
          ) : null}
          <span>
            {t("published")}: {formatNewsDate(article.publishedAt, locale)}
          </span>
          {article.updatedAt && article.updatedAt !== article.publishedAt ? (
            <span>
              {t("updated")}: {formatNewsDate(article.updatedAt, locale)}
            </span>
          ) : null}
          <span>
            {tr.readingTimeMinutes} {t("minRead")}
          </span>
        </div>

        {/* Hero Image */}
        {article.heroMedia?.url ? (
          <figure className="mt-6">
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--bg-secondary)]">
              <Image
                src={article.heroMedia.url}
                alt={alt}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 768px"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span>{caption}</span>
              {article.heroMedia.creatorName || article.heroMedia.sourceLicence ? (
                <span>
                  {[article.heroMedia.creatorName, article.heroMedia.sourceLicence]
                    .filter(Boolean)
                    .join(" / ")}
                </span>
              ) : null}
            </figcaption>
          </figure>
        ) : null}

        {/* Optional Video/Audio Embed (no autoplay) */}
        {article.embedUrl ? (
          <div className="mt-6 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3">
            <iframe
              src={article.embedUrl}
              title={tr.headline}
              className="aspect-video w-full"
              allow="encrypted-media; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : null}

        {/* Engagement Bar */}
        <div
          id="article-engagement"
          className={`mt-6 flex flex-wrap items-center gap-2 rounded p-1 transition-all ${
            highlightEngagement ? "ring-2 ring-[#CFFF04] bg-[#CFFF04]/10" : ""
          }`}
        >
          <Button variant={isLiked ? "primary" : "outline"} size="sm" onClick={handleReact}>
            <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
            <span>{data?.reactionCount ?? 0}</span>
          </Button>
          <Button variant={isBookmarked ? "primary" : "outline"} size="sm" onClick={handleBookmark}>
            <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
            <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleShare}>
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </Button>
        </div>

        {/* Article Body */}
        <div
          className="article-prose mt-8 text-[var(--text-primary)]"
          dangerouslySetInnerHTML={{ __html: tr.bodyHtml || "" }}
        />

        {/* Material Corrections */}
        {article.versions && article.versions.length > 0 ? (
          <div className="mt-8 border-l-4 border-[#14232D] bg-[var(--bg-secondary)] p-4 dark:border-[#CFFF04]">
            <p className="text-xs font-bold uppercase tracking-wider">{t("correction")}</p>
            {article.versions.map((v, i) => (
              <p key={i} className="mt-1 text-sm text-[var(--text-secondary)]">
                {formatNewsDate(v.createdAt, locale)}: {v.publicCorrectionNote}
              </p>
            ))}
          </div>
        ) : null}

        {/* Sources */}
        {tr.sourcesNotes ? (
          <div className="mt-8 border-t border-[var(--border-color)] pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t("sources")}
            </h3>
            <p className="mt-1 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">
              {tr.sourcesNotes}
            </p>
          </div>
        ) : null}

        {/* Tags */}
        {article.tags && article.tags.length > 0 ? (
          <div className="mt-6 flex flex-wrap gap-2">
            {article.tags.map(({ tag }) => (
              <Link key={tag.id} href={`/${locale}/search?tag=${tag.slug}`}>
                <Badge variant="outline">{pickLocalizedName(tag, locale)}</Badge>
              </Link>
            ))}
          </div>
        ) : null}

        {/* Author Card */}
        {article.primaryAuthor ? (
          <div className="mt-8 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link
                  href={`/${locale}/author/${article.primaryAuthor.id}`}
                  className="font-editorial text-lg font-bold hover:underline"
                >
                  {article.primaryAuthor.displayName}
                </Link>
                {article.primaryAuthor.profile?.roleTitle ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    {article.primaryAuthor.profile.roleTitle}
                  </p>
                ) : null}
              </div>
              <Link href={`/${locale}/author/${article.primaryAuthor.id}`}>
                <Button variant="outline" size="sm">
                  View Portfolio
                </Button>
              </Link>
            </div>
          </div>
        ) : null}

        {/* Comments Tree */}
        <CommentTree articleId={article.id} commentsEnabled={article.commentsEnabled} />

        {/* BBC-style Related (3-column text links) */}
        {data?.relatedStories && data.relatedStories.length > 0 ? (
          <section className="mt-12 border-t-2 border-[var(--text-primary)] pt-3">
            <h2 className="mb-5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              {t("relatedStories")}
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              {data.relatedStories.map((rel) => {
                const relTr = pickTranslation(rel.translations, locale);
                if (!relTr) return null;
                return (
                  <Link
                    key={rel.id}
                    href={`/${locale}/articles/${rel.slug}`}
                    className="group block"
                  >
                    <h3 className="font-editorial text-base font-bold leading-snug text-[var(--text-primary)] group-hover:underline">
                      {relTr.headline}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* BBC-style More from 8AM NEWS */}
        {data?.moreFromEightAm && data.moreFromEightAm.length > 0 ? (
          <section className="mt-10 border-t-2 border-[var(--text-primary)] pt-3">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              {t("moreFromEightAm")}
            </h2>
            <div className="divide-y divide-[var(--border-color)]">
              {data.moreFromEightAm.map((item) => {
                const itemTr = pickTranslation(item.translations, locale);
                if (!itemTr) return null;
                return (
                  <Link
                    key={item.id}
                    href={`/${locale}/articles/${item.slug}`}
                    className="group grid grid-cols-1 gap-4 py-5 sm:grid-cols-12 sm:items-start"
                  >
                    <span className="text-xs text-[var(--text-secondary)] sm:col-span-2 sm:pt-1">
                      {formatRelativeNewsTime(item.publishedAt, locale)}
                    </span>
                    <div className="sm:col-span-6">
                      <h3 className="font-editorial text-lg sm:text-xl font-bold leading-snug text-[var(--text-primary)] group-hover:underline">
                        {itemTr.headline}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                        {itemTr.standfirst}
                      </p>
                    </div>
                    <div className="sm:col-span-4">
                      {item.heroMedia?.url ? (
                        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--bg-secondary)]">
                          <Image
                            src={item.heroMedia.url}
                            alt={itemTr.headline}
                            fill
                            sizes="(max-width: 640px) 100vw, 240px"
                            className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          />
                        </div>
                      ) : null}
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </Container>
  );
}
