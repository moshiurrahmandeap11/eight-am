"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ExternalLink, EyeOff, ShieldAlert, Trash2 } from "lucide-react";
import { communityService } from "@/services/community.service";
import { getApiErrorMessage } from "@/lib/axios";
import { formatNewsDate } from "@/lib/locale";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

interface TargetCommentPreview {
  id: string;
  body: string;
  status: string;
  articleId: string;
  guestName?: string | null;
  createdAt: string;
  user?: {
    id: string;
    displayName: string;
    email: string;
    status: string;
    warningCount: number;
  } | null;
  article: { slug: string };
}

interface ReportRecord {
  id: string;
  status: string;
  reason: string;
  details?: string | null;
  targetType: string;
  targetId: string;
  resolutionNote?: string | null;
  createdAt: string;
  reporter?: { id: string; displayName: string };
  targetComment?: TargetCommentPreview | null;
}

export default function ModerationPage() {
  const locale = useLocale();
  const t = useTranslations("dashboard.moderation");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [activeReport, setActiveReport] = useState<ReportRecord | null>(null);
  const [commentAction, setCommentAction] = useState<"" | "HIDE" | "REMOVE" | "RESTORE">("HIDE");
  const [warnUser, setWarnUser] = useState(false);
  const [suspendMode, setSuspendMode] = useState<"NONE" | "7" | "30" | "PERMANENT">("NONE");
  const [resolutionNote, setResolutionNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: reports = [], isLoading, refetch } = useQuery({
    queryKey: ["moderation", "reports"],
    queryFn: () => communityService.getReports(),
  });

  const filteredReports = useMemo(() => {
    const list = reports as ReportRecord[];
    if (statusFilter === "ALL") return list;
    return list.filter((r) => r.status === statusFilter);
  }, [reports, statusFilter]);

  const openModerationModal = (rep: ReportRecord) => {
    setActiveReport(rep);
    setCommentAction(rep.targetComment ? "HIDE" : "");
    setWarnUser(false);
    setSuspendMode("NONE");
    setResolutionNote("");
  };

  const handleDismiss = async (id: string) => {
    try {
      await communityService.resolveReport(id, {
        status: "DISMISSED",
        resolutionNote: "Dismissed by moderator",
      });
      toast.success("Report dismissed");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleSubmitAction = async () => {
    if (!activeReport) return;
    setSubmitting(true);
    try {
      const targetUserId = activeReport.targetComment?.user?.id;
      const payload: Record<string, unknown> = {
        status: "RESOLVED",
        resolutionNote: resolutionNote.trim() || "Resolved by moderator",
      };

      if (commentAction && activeReport.targetType === "COMMENT") {
        payload.commentAction = commentAction;
      }
      if (warnUser && targetUserId) {
        payload.warnUserId = targetUserId;
      }
      if (suspendMode !== "NONE" && targetUserId) {
        payload.suspendUserId = targetUserId;
        if (suspendMode === "PERMANENT") {
          payload.permanentSuspend = true;
        } else {
          payload.suspendDays = Number(suspendMode);
        }
      }

      await communityService.resolveReport(activeReport.id, payload);
      toast.success("Moderation action applied & report resolved");
      setActiveReport(null);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] pb-3">
        <div>
          <h1 className="font-editorial text-2xl font-bold">{t("title")}</h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{t("subtitle")}</p>
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          containerClassName="w-40"
          options={[
            { label: "All Reports", value: "ALL" },
            { label: "Open Only", value: "OPEN" },
            { label: "Resolved", value: "RESOLVED" },
            { label: "Dismissed", value: "DISMISSED" },
          ]}
        />
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading reports...</p>
      ) : filteredReports.length === 0 ? (
        <p className="border border-[var(--border-color)] p-6 text-center text-sm text-[var(--text-secondary)]">
          {t("empty")}
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {filteredReports.map((rep) => (
            <div key={rep.id} className="space-y-3 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={rep.status === "OPEN" ? "lime" : "outline"}>{rep.status}</Badge>
                    <Badge variant="navy">{rep.reason}</Badge>
                    <span className="text-xs text-[var(--text-secondary)]">
                      {formatNewsDate(rep.createdAt, locale)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm">
                    Reported by <strong>{rep.reporter?.displayName || "User"}</strong> · Target:{" "}
                    {rep.targetType}
                  </p>
                  {rep.details ? (
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      Reporter note: {rep.details}
                    </p>
                  ) : null}
                  {rep.resolutionNote ? (
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      Resolution: {rep.resolutionNote}
                    </p>
                  ) : null}
                </div>

                {rep.status === "OPEN" ? (
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="primary" onClick={() => openModerationModal(rep)}>
                      <ShieldAlert className="mr-1.5 h-3.5 w-3.5" />
                      {t("moderateResolve")}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleDismiss(rep.id)}>
                      {t("dismiss")}
                    </Button>
                  </div>
                ) : null}
              </div>

              {/* Reported Comment Preview */}
              {rep.targetComment ? (
                <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--text-primary)]">
                        {rep.targetComment.user?.displayName || rep.targetComment.guestName || "Guest"}
                      </span>
                      {rep.targetComment.user ? (
                        <>
                          <span className="text-[var(--text-secondary)]">
                            ({rep.targetComment.user.email})
                          </span>
                          <Badge variant="outline">Comment: {rep.targetComment.status}</Badge>
                          <Badge variant="outline">
                            Warnings: {rep.targetComment.user.warningCount}
                          </Badge>
                          {rep.targetComment.user.status !== "ACTIVE" ? (
                            <Badge variant="navy">{rep.targetComment.user.status}</Badge>
                          ) : null}
                        </>
                      ) : (
                        <>
                          <Badge variant="outline">Guest</Badge>
                          <Badge variant="outline">Comment: {rep.targetComment.status}</Badge>
                        </>
                      )}
                    </div>
                    <Link
                      href={`/${locale}/articles/${rep.targetComment.article.slug}#comment-${rep.targetComment.id}`}
                      className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)] hover:underline"
                    >
                      <span>{t("viewOnArticle")}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-primary)]">
                    “{rep.targetComment.body}”
                  </p>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}

      {/* Moderate & Resolve Modal */}
      <Modal
        isOpen={Boolean(activeReport)}
        onClose={() => setActiveReport(null)}
        title="Moderate Report"
        className="max-w-lg"
      >
        {activeReport ? (
          <div className="space-y-4">
            {activeReport.targetComment ? (
              <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-xs">
                <p className="font-bold">
                  {activeReport.targetComment.user?.displayName ||
                    activeReport.targetComment.guestName ||
                    "Guest"}
                </p>
                <p className="mt-1 text-sm text-[var(--text-primary)]">
                  “{activeReport.targetComment.body}”
                </p>
              </div>
            ) : null}

            {activeReport.targetType === "COMMENT" ? (
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  Comment Action
                </label>
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant={commentAction === "" ? "primary" : "outline"}
                    onClick={() => setCommentAction("")}
                  >
                    Keep Visible
                  </Button>
                  <Button
                    size="sm"
                    variant={commentAction === "HIDE" ? "primary" : "outline"}
                    onClick={() => setCommentAction("HIDE")}
                    className="gap-1"
                  >
                    <EyeOff className="h-3.5 w-3.5" />
                    Hide
                  </Button>
                  <Button
                    size="sm"
                    variant={commentAction === "REMOVE" ? "danger" : "outline"}
                    onClick={() => setCommentAction("REMOVE")}
                    className="gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </Button>
                </div>
              </div>
            ) : null}

            {activeReport.targetComment?.user ? (
              <div className="space-y-3 border-t border-[var(--border-color)] pt-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={warnUser}
                    onChange={(e) => setWarnUser(e.target.checked)}
                    className="h-4 w-4 accent-[#14232D]"
                  />
                  <span>
                    Send official warning to{" "}
                    <strong>{activeReport.targetComment.user.displayName}</strong>
                  </span>
                </label>

                <Select
                  label="Account Suspension"
                  value={suspendMode}
                  onChange={(e) =>
                    setSuspendMode(e.target.value as "NONE" | "7" | "30" | "PERMANENT")
                  }
                  options={[
                    { label: "Do not suspend", value: "NONE" },
                    { label: "Suspend for 7 days", value: "7" },
                    { label: "Suspend for 30 days", value: "30" },
                    { label: "Permanent suspension", value: "PERMANENT" },
                  ]}
                />
              </div>
            ) : null}

            <Input
              label="Resolution Note"
              placeholder="Reason or note for audit log & user warning..."
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
            />

            <div className="flex justify-end gap-2 pt-2">
              <Button size="sm" variant="ghost" onClick={() => setActiveReport(null)}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" isLoading={submitting} onClick={handleSubmitAction}>
                Apply & Resolve
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
