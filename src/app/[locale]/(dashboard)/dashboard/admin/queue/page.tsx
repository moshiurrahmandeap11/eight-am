"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Eye } from "lucide-react";
import { articleService } from "@/services/article.service";
import { pickLocalizedName, pickTranslation, formatNewsDate } from "@/lib/locale";
import { getApiErrorMessage } from "@/lib/axios";
import { usePermission } from "@/hooks/usePermission";
import { Article } from "@/types";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { ArticlePreviewModal } from "@/components/shared/ArticlePreviewModal";

export default function EditorialQueuePage() {
  const locale = useLocale();
  const { can } = usePermission();
  const [statusFilter, setStatusFilter] = useState("");
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [decision, setDecision] = useState<"IN_REVIEW" | "REVISION_REQUESTED" | "REJECTED">("REVISION_REQUESTED");
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["articles", "queue", statusFilter],
    queryFn: () => articleService.getQueue({ status: statusFilter || undefined }),
  });

  const runAction = async (key: string, fn: () => Promise<unknown>, msg: string) => {
    setLoadingKey(key);
    try {
      await fn();
      toast.success(msg);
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

  const submitReview = async () => {
    if (!reviewId) return;
    await runAction(
      "review:save",
      () => articleService.reviewArticle(reviewId, { decision, feedbackNote }),
      "Review decision recorded"
    );
    setReviewId(null);
    setFeedbackNote("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">Editorial Queue</h1>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          placeholder="All Statuses"
          containerClassName="w-56"
          options={[
            { label: "Submitted", value: "SUBMITTED" },
            { label: "In Review", value: "IN_REVIEW" },
            { label: "Revision Requested", value: "REVISION_REQUESTED" },
            { label: "Approved", value: "APPROVED" },
            { label: "Scheduled", value: "SCHEDULED" },
            { label: "Published", value: "PUBLISHED" },
            { label: "Archived", value: "ARCHIVED" },
          ]}
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading queue...</p>
      ) : (data?.data || []).length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No submissions in queue.</p>
      ) : (
        <div className="overflow-x-auto border border-[var(--border-color)]">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                <th className="px-4 py-3 font-semibold">Headline</th>
                <th className="px-4 py-3 font-semibold">Author</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Updated</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {(data?.data || []).map((art) => {
                const tr = pickTranslation(art.translations, locale);
                return (
                  <tr key={art.id} className="hover:bg-[var(--bg-secondary)]/50 transition-colors">
                    <td className="px-4 py-3 font-editorial font-bold text-[var(--text-primary)]">
                      {tr?.headline || art.slug}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {art.primaryAuthor?.displayName || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">
                      {art.category ? pickLocalizedName(art.category, locale) : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant={art.status === "PUBLISHED" ? "lime" : "navy"}>
                          {art.status}
                        </Badge>
                        {art.isSensitive ? <Badge variant="outline">Sensitive</Badge> : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)] whitespace-nowrap">
                      {formatNewsDate(art.updatedAt, locale)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          isLoading={loadingKey === `${art.id}:preview`}
                          disabled={Boolean(loadingKey)}
                          onClick={() => handleOpenPreview(art.id)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={Boolean(loadingKey)}
                          onClick={() => setReviewId(art.id)}
                        >
                          Review
                        </Button>
                        {can("article:publish") &&
                        art.status !== "APPROVED" &&
                        art.status !== "SCHEDULED" &&
                        art.status !== "PUBLISHED" &&
                        art.status !== "ARCHIVED" ? (
                          <Button
                            size="sm"
                            variant="secondary"
                            isLoading={loadingKey === `${art.id}:approve`}
                            disabled={Boolean(loadingKey)}
                            onClick={() =>
                              runAction(
                                `${art.id}:approve`,
                                () => articleService.approveArticle(art.id),
                                "Approved"
                              )
                            }
                          >
                            Approve
                          </Button>
                        ) : null}
                        {can("article:publish") && art.status !== "PUBLISHED" ? (
                          <Button
                            size="sm"
                            variant="accent"
                            isLoading={loadingKey === `${art.id}:publish`}
                            disabled={Boolean(loadingKey)}
                            onClick={() =>
                              runAction(
                                `${art.id}:publish`,
                                () => articleService.publishArticle(art.id),
                                "Published"
                              )
                            }
                          >
                            Publish
                          </Button>
                        ) : null}
                        {can("article:publish") && art.status === "PUBLISHED" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            isLoading={loadingKey === `${art.id}:archive`}
                            disabled={Boolean(loadingKey)}
                            onClick={() =>
                              runAction(
                                `${art.id}:archive`,
                                () => articleService.archiveArticle(art.id),
                                "Archived"
                              )
                            }
                          >
                            Archive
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

      <Modal isOpen={Boolean(reviewId)} onClose={() => setReviewId(null)} title="Editorial Review">
        <div className="space-y-4">
          <Select
            label="Decision"
            value={decision}
            onChange={(e) => setDecision(e.target.value as any)}
            options={[
              { label: "Mark In Review", value: "IN_REVIEW" },
              { label: "Request Revision", value: "REVISION_REQUESTED" },
              { label: "Reject Submission", value: "REJECTED" },
            ]}
          />
          <Input
            label="Feedback Note for Contributor"
            value={feedbackNote}
            onChange={(e) => setFeedbackNote(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReviewId(null)}>
              Cancel
            </Button>
            <Button isLoading={loadingKey === "review:save"} onClick={submitReview}>
              Save Review
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
