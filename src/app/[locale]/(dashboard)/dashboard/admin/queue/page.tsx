"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { articleService } from "@/services/article.service";
import { pickTranslation, formatNewsDate } from "@/lib/locale";
import { getApiErrorMessage } from "@/lib/axios";
import { usePermission } from "@/hooks/usePermission";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";

export default function EditorialQueuePage() {
  const locale = useLocale();
  const { can } = usePermission();
  const [statusFilter, setStatusFilter] = useState("");
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [decision, setDecision] = useState<"IN_REVIEW" | "REVISION_REQUESTED" | "REJECTED">("REVISION_REQUESTED");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["articles", "queue", statusFilter],
    queryFn: () => articleService.getQueue({ status: statusFilter || undefined }),
  });

  const runAction = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      toast.success(msg);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const submitReview = async () => {
    if (!reviewId) return;
    await runAction(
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
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.data || []).map((art) => {
            const tr = pickTranslation(art.translations, locale);
            return (
              <div key={art.id} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={art.status === "PUBLISHED" ? "lime" : "navy"}>
                      {art.status}
                    </Badge>
                    {art.isSensitive ? <Badge variant="outline">Sensitive</Badge> : null}
                    <span className="text-xs text-[var(--text-secondary)]">
                      By {art.primaryAuthor?.displayName} · {formatNewsDate(art.updatedAt, locale)}
                    </span>
                  </div>
                  <h2 className="mt-1 font-editorial text-lg font-bold">{tr?.headline || art.slug}</h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => setReviewId(art.id)}>
                    Review / Feedback
                  </Button>
                  {can("article:publish") && art.status !== "PUBLISHED" ? (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => runAction(() => articleService.approveArticle(art.id), "Approved")}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="accent"
                        onClick={() => runAction(() => articleService.publishArticle(art.id), "Published")}
                      >
                        Publish
                      </Button>
                    </>
                  ) : null}
                  {can("article:publish") && art.status === "PUBLISHED" ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => runAction(() => articleService.archiveArticle(art.id), "Archived")}
                    >
                      Archive
                    </Button>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}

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
            <Button onClick={submitReview}>Save Review</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
