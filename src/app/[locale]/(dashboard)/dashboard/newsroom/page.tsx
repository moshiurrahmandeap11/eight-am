"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Eye, Pencil, Send, Trash2 } from "lucide-react";
import { articleService } from "@/services/article.service";
import { pickLocalizedName, pickTranslation, formatNewsDate } from "@/lib/locale";
import { getApiErrorMessage } from "@/lib/axios";
import { Article } from "@/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { ArticlePreviewModal } from "@/components/shared/ArticlePreviewModal";

export default function NewsroomPage() {
  const locale = useLocale();
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Article | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["articles", "mine"],
    queryFn: () => articleService.getMyArticles(),
  });

  const handleSubmit = async (id: string) => {
    setLoadingKey(`${id}:submit`);
    try {
      await articleService.submitArticle(id);
      toast.success("Submitted for editorial review");
      await refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingKey(null);
    }
  };

  const handleOpenPreview = async (id: string) => {
    setLoadingKey(`${id}:preview`);
    try {
      const full = await articleService.getPreview(id);
      setPreviewArticle(full);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingKey(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await articleService.deleteArticle(deleteTarget.id);
      toast.success("Article deleted");
      setDeleteTarget(null);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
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
        <div className="overflow-x-auto border border-[var(--border-color)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="px-4 py-3 font-semibold">Headline</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Views</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {(data?.articles || []).map((art) => {
                const tr = pickTranslation(art.translations, locale);
                const canEdit =
                  art.status === "DRAFT" || art.status === "REVISION_REQUESTED";
                const canDelete =
                  art.status === "DRAFT" ||
                  art.status === "REVISION_REQUESTED" ||
                  art.status === "REJECTED" ||
                  art.status === "SUBMITTED";

                return (
                  <tr key={art.id} className="hover:bg-[var(--bg-secondary)]/50 transition-colors">
                    <td className="px-4 py-3 font-editorial font-bold text-[var(--text-primary)]">
                      {tr?.headline || "Untitled"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {art.category ? pickLocalizedName(art.category, locale) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={art.status === "PUBLISHED" ? "lime" : "navy"}>
                        {art.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {art.viewCount}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {formatNewsDate(art.updatedAt, locale)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={loadingKey === `${art.id}:preview`}
                          disabled={Boolean(loadingKey)}
                          onClick={() => handleOpenPreview(art.id)}
                          title="Preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Preview</span>
                        </Button>

                        {canEdit ? (
                          <Link href={`/${locale}/dashboard/newsroom/${art.id}/edit`}>
                            <Button size="sm" variant="outline" disabled={Boolean(loadingKey)} title="Edit">
                              <Pencil className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Edit</span>
                            </Button>
                          </Link>
                        ) : null}

                        {canEdit ? (
                          <Button
                            size="sm"
                            variant="accent"
                            isLoading={loadingKey === `${art.id}:submit`}
                            disabled={Boolean(loadingKey)}
                            onClick={() => handleSubmit(art.id)}
                            title="Submit"
                          >
                            <Send className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Submit</span>
                          </Button>
                        ) : null}

                        {canDelete ? (
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={Boolean(loadingKey)}
                            onClick={() => setDeleteTarget(art)}
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Delete</span>
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ArticlePreviewModal
        article={previewArticle}
        onClose={() => setPreviewArticle(null)}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete Article"
      >
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            Are you sure you want to delete{" "}
            <strong className="text-[var(--text-primary)]">
              {deleteTarget ? pickTranslation(deleteTarget.translations, locale)?.headline : ""}
            </strong>
            ? This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" isLoading={deleting} onClick={handleConfirmDelete}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
