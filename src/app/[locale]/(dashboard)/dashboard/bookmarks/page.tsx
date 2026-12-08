"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { communityService } from "@/services/community.service";
import { pickTranslation, formatNewsDate } from "@/lib/locale";
import { Button } from "@/components/ui/Button";

export default function BookmarksPage() {
  const locale = useLocale();
  const { data: bookmarks = [], isLoading, refetch } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: () => communityService.getBookmarks(),
  });

  const handleRemove = async (articleId: string) => {
    await communityService.toggleBookmark(articleId);
    toast.success("Bookmark removed");
    refetch();
  };

  return (
    <div className="space-y-4">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        Saved Bookmarks
      </h1>
      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading...</p>
      ) : bookmarks.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No bookmarked articles yet.</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {bookmarks.map((b) => {
            const tr = pickTranslation(b.article.translations, locale);
            return (
              <div key={b.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <Link
                    href={`/${locale}/articles/${b.article.slug}`}
                    className="font-editorial text-lg font-bold hover:underline"
                  >
                    {tr?.headline}
                  </Link>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Saved {formatNewsDate(b.createdAt, locale)}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => handleRemove(b.articleId)}>
                  Remove
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
