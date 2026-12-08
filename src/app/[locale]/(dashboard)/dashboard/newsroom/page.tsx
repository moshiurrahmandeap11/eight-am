"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { articleService } from "@/services/article.service";
import { pickTranslation, formatNewsDate } from "@/lib/locale";
import { getApiErrorMessage } from "@/lib/axios";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function NewsroomPage() {
  const locale = useLocale();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["articles", "mine"],
    queryFn: () => articleService.getMyArticles(),
  });

  const handleSubmit = async (id: string) => {
    try {
      await articleService.submitArticle(id);
      toast.success("Submitted for editorial review");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">My Newsroom Articles</h1>
        <Link href={`/${locale}/dashboard/newsroom/new`}>
          <Button size="sm">Create New Article</Button>
        </Link>
      </div>

      {data?.statusCounts?.length ? (
        <div className="flex flex-wrap gap-2">
          {data.statusCounts.map((s) => (
            <Badge key={s.status} variant="outline">
              {s.status}: {s._count.status}
            </Badge>
          ))}
        </div>
      ) : null}

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading...</p>
      ) : (data?.articles || []).length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No articles created yet.</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.articles || []).map((art) => {
            const tr = pickTranslation(art.translations, locale);
            return (
              <div key={art.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={art.status === "PUBLISHED" ? "lime" : "navy"}>
                      {art.status}
                    </Badge>
                    <span className="text-xs text-[var(--text-secondary)]">
                      Views: {art.viewCount}
                    </span>
                  </div>
                  <h2 className="mt-1 font-editorial text-lg font-bold">{tr?.headline || "Untitled"}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Updated {formatNewsDate(art.updatedAt, locale)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(art.status === "DRAFT" || art.status === "REVISION_REQUESTED") ? (
                    <Button size="sm" variant="accent" onClick={() => handleSubmit(art.id)}>
                      Submit
                    </Button>
                  ) : null}
                  {art.status === "PUBLISHED" ? (
                    <Link href={`/${locale}/articles/${art.slug}`}>
                      <Button size="sm" variant="outline">
                        View Public
                      </Button>
                    </Link>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
