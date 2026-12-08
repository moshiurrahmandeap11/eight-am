"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  CalendarClock,
  Edit3,
  Eye,
  History,
  MessageSquareText,
  RotateCcw,
  UserCheck,
} from "lucide-react";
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
import { Checkbox } from "@/components/ui/Checkbox";
import { ArticlePreviewModal } from "@/components/shared/ArticlePreviewModal";

export default function EditorialQueuePage() {
  const locale = useLocale();
  const { can } = usePermission();
  const [statusFilter, setStatusFilter] = useState("");
  const [previewArticle, setPreviewArticle] = useState<Article | null>(null);
  const [loadingKey, setLoadingKey] = useState<string | null>(null);

  // Review modal
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [feedbackNote, setFeedbackNote] = useState("");
  const [decision, setDecision] = useState<"IN_REVIEW" | "REVISION_REQUESTED" | "REJECTED">(
    "REVISION_REQUESTED"
  );

  // Assign editor modal
  const [assignTarget, setAssignTarget] = useState<Article | null>(null);
  const [selectedEditorId, setSelectedEditorId] = useState("");

  // Schedule modal
  const [scheduleTarget, setScheduleTarget] = useState<Article | null>(null);
  const [scheduledAt, setScheduledAt] = useState("");
  const [scheduledUnpublishAt, setScheduledUnpublishAt] = useState("");

  // Internal notes modal
  const [notesTarget, setNotesTarget] = useState<Article | null>(null);
  const [newNote, setNewNote] = useState("");

  // Versions modal
  const [versionsTarget, setVersionsTarget] = useState<Article | null>(null);

  // Correction modal
  const [correctionTarget, setCorrectionTarget] = useState<Article | null>(null);
  const [corrLocale, setCorrLocale] = useState<"EN" | "RU">("EN");
  const [corrHeadline, setCorrHeadline] = useState("");
  const [corrStandfirst, setCorrStandfirst] = useState("");
  const [corrBodyHtml, setCorrBodyHtml] = useState("");
  const [corrChangeNote, setCorrChangeNote] = useState("");
  const [corrIsMaterial, setCorrIsMaterial] = useState(true);
  const [corrPublicNote, setCorrPublicNote] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["articles", "queue", statusFilter],
    queryFn: () => articleService.getQueue({ status: statusFilter || undefined }),
  });

  const { data: editors = [] } = useQuery({
    queryKey: ["articles", "editorial-staff"],
    queryFn: () => articleService.listEditorialStaff(),
    enabled: can("article:review"),
  });

  const { data: internalNotes = [], refetch: refetchNotes } = useQuery({
    queryKey: ["articles", "internal-notes", notesTarget?.id],
    queryFn: () => articleService.getInternalNotes(notesTarget!.id),
    enabled: Boolean(notesTarget?.id),
  });

  const { data: versions = [] } = useQuery({
    queryKey: ["articles", "versions", versionsTarget?.id],
    queryFn: () => articleService.getVersions(versionsTarget!.id),
    enabled: Boolean(versionsTarget?.id),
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

  const submitAssign = async () => {
    if (!assignTarget) return;
    await runAction(
      "assign:save",
      () => articleService.assignEditor(assignTarget.id, selectedEditorId || null),
      "Assigned editor updated"
    );
    setAssignTarget(null);
  };

  const submitSchedule = async () => {
    if (!scheduleTarget || !scheduledAt) {
      return toast.error("Select publish date and time");
    }
    await runAction(
      "schedule:save",
      () =>
        articleService.scheduleArticle(scheduleTarget.id, {
          scheduledAt: new Date(scheduledAt).toISOString(),
          scheduledUnpublishAt: scheduledUnpublishAt
            ? new Date(scheduledUnpublishAt).toISOString()
            : null,
        }),
      "Article scheduled"
    );
    setScheduleTarget(null);
    setScheduledAt("");
    setScheduledUnpublishAt("");
  };

  const submitInternalNote = async () => {
    if (!notesTarget || !newNote.trim()) return;
    setLoadingKey("notes:save");
    try {
      await articleService.addInternalNote(notesTarget.id, newNote.trim());
      setNewNote("");
      await refetchNotes();
      toast.success("Internal note added");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingKey(null);
    }
  };

  const openCorrectionModal = async (art: Article) => {
    setLoadingKey(`${art.id}:corr-load`);
    try {
      const full = await articleService.getPreview(art.id);
      const targetLoc = locale.toUpperCase() === "RU" ? "RU" : "EN";
      const tr = full.translations.find((t) => t.locale === targetLoc) || full.translations[0];
      setCorrectionTarget(full);
      setCorrLocale((tr?.locale as "EN" | "RU") || "EN");
      setCorrHeadline(tr?.headline || "");
      setCorrStandfirst(tr?.standfirst || "");
      setCorrBodyHtml(tr?.bodyHtml || "");
      setCorrChangeNote("");
      setCorrIsMaterial(true);
      setCorrPublicNote("");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoadingKey(null);
    }
  };

  const submitCorrection = async () => {
    if (!correctionTarget || !corrChangeNote.trim()) {
      return toast.error("Change summary note is required");
    }
    await runAction(
      "corr:save",
      () =>
        articleService.publishCorrection(correctionTarget.id, {
          locale: corrLocale,
          ...(corrHeadline.trim() ? { headline: corrHeadline.trim() } : {}),
          ...(corrStandfirst.trim() ? { standfirst: corrStandfirst.trim() } : {}),
          ...(corrBodyHtml.trim() ? { bodyHtml: corrBodyHtml.trim() } : {}),
          changeNote: corrChangeNote.trim(),
          isMaterialCorrection: corrIsMaterial,
          ...(corrPublicNote.trim() ? { publicCorrectionNote: corrPublicNote.trim() } : {}),
        }),
      "Correction published"
    );
    setCorrectionTarget(null);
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
                <th className="px-4 py-3 font-semibold">Assigned Editor</th>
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
                      {art.assignedEditor?.displayName || "Unassigned"}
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
                          title="Preview layout"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={Boolean(loadingKey)}
                          onClick={() => {
                            setAssignTarget(art);
                            setSelectedEditorId(art.assignedEditorId || "");
                          }}
                          title="Assign editor / fact-checker"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={Boolean(loadingKey)}
                          onClick={() => setNotesTarget(art)}
                          title="Internal editorial notes"
                        >
                          <MessageSquareText className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={Boolean(loadingKey)}
                          onClick={() => setVersionsTarget(art)}
                          title="Revision history"
                        >
                          <History className="h-3.5 w-3.5" />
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
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={Boolean(loadingKey)}
                              onClick={() => setScheduleTarget(art)}
                              title="Schedule publication"
                            >
                              <CalendarClock className="h-3.5 w-3.5" />
                            </Button>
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
                          </>
                        ) : null}
                        {can("article:publish") && art.status === "PUBLISHED" ? (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={loadingKey === `${art.id}:corr-load`}
                              disabled={Boolean(loadingKey)}
                              onClick={() => openCorrectionModal(art)}
                              title="Publish correction or update"
                            >
                              <Edit3 className="mr-1 h-3.5 w-3.5" />
                              Correction
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              isLoading={loadingKey === `${art.id}:unpublish`}
                              disabled={Boolean(loadingKey)}
                              onClick={() =>
                                runAction(
                                  `${art.id}:unpublish`,
                                  () => articleService.unpublishArticle(art.id),
                                  "Unpublished"
                                )
                              }
                            >
                              <RotateCcw className="mr-1 h-3.5 w-3.5" />
                              Unpublish
                            </Button>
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
                          </>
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

      <ArticlePreviewModal article={previewArticle} onClose={() => setPreviewArticle(null)} />

      {/* Review Modal */}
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

      {/* Assign Editor Modal */}
      <Modal
        isOpen={Boolean(assignTarget)}
        onClose={() => setAssignTarget(null)}
        title="Assign Editor / Fact-checker"
      >
        <div className="space-y-4">
          <Select
            label="Editorial Staff Member"
            value={selectedEditorId}
            onChange={(e) => setSelectedEditorId(e.target.value)}
            options={[
              { label: "Unassigned", value: "" },
              ...editors.map((ed) => ({
                label: `${ed.displayName} (${ed.userRoles.map((r) => r.role.name).join(", ")})`,
                value: ed.id,
              })),
            ]}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAssignTarget(null)}>
              Cancel
            </Button>
            <Button isLoading={loadingKey === "assign:save"} onClick={submitAssign}>
              Assign
            </Button>
          </div>
        </div>
      </Modal>

      {/* Schedule Modal */}
      <Modal
        isOpen={Boolean(scheduleTarget)}
        onClose={() => setScheduleTarget(null)}
        title="Schedule Publication"
      >
        <div className="space-y-4">
          <Input
            type="datetime-local"
            label="Publish At"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            required
          />
          <Input
            type="datetime-local"
            label="Auto-Unpublish At (Optional)"
            value={scheduledUnpublishAt}
            onChange={(e) => setScheduledUnpublishAt(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setScheduleTarget(null)}>
              Cancel
            </Button>
            <Button isLoading={loadingKey === "schedule:save"} onClick={submitSchedule}>
              Schedule
            </Button>
          </div>
        </div>
      </Modal>

      {/* Internal Notes Modal */}
      <Modal
        isOpen={Boolean(notesTarget)}
        onClose={() => setNotesTarget(null)}
        title="Internal Editorial Notes (Private)"
        className="max-w-lg"
      >
        <div className="space-y-4">
          <div className="max-h-60 overflow-y-auto space-y-2 border border-[var(--border-color)] p-3">
            {internalNotes.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">No internal notes yet.</p>
            ) : (
              internalNotes.map((n) => (
                <div key={n.id} className="border-b border-[var(--border-color)] pb-2 last:border-b-0">
                  <div className="flex justify-between text-[11px] text-[var(--text-secondary)]">
                    <span className="font-bold text-[var(--text-primary)]">{n.author.displayName}</span>
                    <span>{formatNewsDate(n.createdAt, locale)}</span>
                  </div>
                  <p className="mt-1 text-xs">{n.note}</p>
                </div>
              ))
            )}
          </div>
          <div className="flex gap-2">
            <Input
              placeholder="Add private fact-check or editorial note..."
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              containerClassName="flex-1"
            />
            <Button isLoading={loadingKey === "notes:save"} onClick={submitInternalNote}>
              Add Note
            </Button>
          </div>
        </div>
      </Modal>

      {/* Version History Modal */}
      <Modal
        isOpen={Boolean(versionsTarget)}
        onClose={() => setVersionsTarget(null)}
        title="Revision & Version History"
        className="max-w-xl"
      >
        <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-color)]">
          {versions.length === 0 ? (
            <p className="text-xs text-[var(--text-secondary)] py-4">No snapshots recorded yet.</p>
          ) : (
            versions.map((v) => (
              <div key={v.id} className="py-3 space-y-1 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">v{v.versionNumber}</Badge>
                    <Badge variant="outline">{v.locale}</Badge>
                    {v.isMaterialCorrection ? <Badge variant="lime">Material Correction</Badge> : null}
                  </div>
                  <span className="text-[var(--text-secondary)]">
                    {formatNewsDate(v.createdAt, locale)}
                  </span>
                </div>
                <p className="font-bold text-sm">{v.headline}</p>
                {v.changeNote ? (
                  <p className="text-[var(--text-secondary)]">Change note: {v.changeNote}</p>
                ) : null}
                {v.publicCorrectionNote ? (
                  <p className="text-[var(--text-primary)]">Public note: {v.publicCorrectionNote}</p>
                ) : null}
                {v.editor ? (
                  <p className="text-[var(--text-secondary)]">Edited by {v.editor.displayName}</p>
                ) : null}
              </div>
            ))
          )}
        </div>
      </Modal>

      {/* Publish Correction Modal */}
      <Modal
        isOpen={Boolean(correctionTarget)}
        onClose={() => setCorrectionTarget(null)}
        title="Publish Correction / Update"
        className="max-w-2xl"
      >
        {correctionTarget ? (
          <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
            <Select
              label="Language Edition"
              value={corrLocale}
              onChange={(e) => {
                const nextLoc = e.target.value as "EN" | "RU";
                setCorrLocale(nextLoc);
                const tr = correctionTarget.translations.find((t) => t.locale === nextLoc);
                if (tr) {
                  setCorrHeadline(tr.headline);
                  setCorrStandfirst(tr.standfirst);
                  setCorrBodyHtml(tr.bodyHtml || "");
                }
              }}
              options={[
                { label: "English (EN)", value: "EN" },
                { label: "Russian (RU)", value: "RU" },
              ]}
            />
            <Input
              label="Updated Headline"
              value={corrHeadline}
              onChange={(e) => setCorrHeadline(e.target.value)}
            />
            <Input
              label="Updated Standfirst"
              value={corrStandfirst}
              onChange={(e) => setCorrStandfirst(e.target.value)}
            />
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Updated Article HTML
              </label>
              <textarea
                rows={5}
                value={corrBodyHtml}
                onChange={(e) => setCorrBodyHtml(e.target.value)}
                className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-xs"
              />
            </div>
            <Input
              label="Internal Change Summary (Required)"
              placeholder="e.g. Fixed date typo in paragraph 3"
              value={corrChangeNote}
              onChange={(e) => setCorrChangeNote(e.target.value)}
              required
            />
            <Checkbox
              label="Display as material public correction notice on the article page"
              checked={corrIsMaterial}
              onChange={(e) => setCorrIsMaterial(e.target.checked)}
            />
            {corrIsMaterial ? (
              <Input
                label="Public Correction Note"
                placeholder="Correction: Earlier version misstated..."
                value={corrPublicNote}
                onChange={(e) => setCorrPublicNote(e.target.value)}
              />
            ) : null}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCorrectionTarget(null)}>
                Cancel
              </Button>
              <Button isLoading={loadingKey === "corr:save"} onClick={submitCorrection}>
                Publish Correction
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
