"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { Flag, Heart, MessageSquare, Pencil, Trash2 } from "lucide-react";
import { communityService } from "@/services/community.service";
import { usePermission } from "@/hooks/usePermission";
import { getApiErrorMessage } from "@/lib/axios";
import { formatNewsDate } from "@/lib/locale";
import { CommentItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";

interface CommentNode extends CommentItem {
  children: CommentNode[];
}

function buildCommentTree(items: CommentItem[]): CommentNode[] {
  const map = new Map<string, CommentNode>();
  const roots: CommentNode[] = [];

  for (const item of items) {
    map.set(item.id, { ...item, children: [] });
  }
  for (const node of map.values()) {
    if (node.parentCommentId && map.has(node.parentCommentId)) {
      map.get(node.parentCommentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  return roots;
}

interface CommentBranchProps {
  node: CommentNode;
  depth: number;
  articleId: string;
  highlightedCommentId: string | null;
  onReplySubmit: (parentId: string, text: string) => Promise<void>;
  onReportClick: (commentId: string) => void;
  onRefresh: () => void;
}

function CommentBranch({
  node,
  depth,
  articleId,
  highlightedCommentId,
  onReplySubmit,
  onReportClick,
  onRefresh,
}: CommentBranchProps) {
  const t = useTranslations("article");
  const locale = useLocale();
  const { user, can } = usePermission();
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editText, setEditText] = useState(node.body);
  const [submitting, setSubmitting] = useState(false);

  const isOwner = Boolean(user?.id && node.userId && user.id === node.userId);
  const isModerator = can("comment:moderate");
  const authorName = node.user?.displayName || node.guestName || "Guest";

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onReplySubmit(node.id, replyText.trim());
      setReplyText("");
      setReplyOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editText.trim()) return;
    try {
      await communityService.editComment(node.id, editText.trim());
      toast.success("Comment updated");
      setEditOpen(false);
      onRefresh();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleDelete = async () => {
    try {
      await communityService.deleteComment(node.id);
      toast.success("Comment removed");
      onRefresh();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleLike = async () => {
    if (!user) {
      toast.error(t("signInToComment"));
      return;
    }
    try {
      await communityService.toggleReaction({
        targetType: "COMMENT",
        targetId: node.id,
        reactionType: "LIKE",
      });
      onRefresh();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18 }}
      id={`comment-${node.id}`}
      className="relative"
    >
      <div
        className={`border p-3 sm:p-4 transition-colors duration-500 ${
          highlightedCommentId === node.id
            ? "border-[#14232D] dark:border-[#CFFF04] ring-2 ring-[#CFFF04] bg-[#CFFF04]/10"
            : "border-[var(--border-color)] bg-[var(--bg-primary)]"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[var(--text-primary)]">{authorName}</span>
            {node.user?.isVerifiedContributor ? (
              <Badge variant="lime">{t("verifiedContributor")}</Badge>
            ) : !node.user ? (
              <Badge variant="outline">Guest</Badge>
            ) : null}
            {node.isEdited ? (
              <span className="text-[11px] text-[var(--text-secondary)]">({t("edited")})</span>
            ) : null}
          </div>
          <span className="text-[var(--text-secondary)]">
            {formatNewsDate(node.createdAt, locale)}
          </span>
        </div>

        {editOpen ? (
          <div className="mt-2 space-y-2">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={2}
              className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-sm focus:border-[#14232D] focus:outline-none"
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleEdit}>
                {t("save")}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditOpen(false)}>
                {t("cancel")}
              </Button>
            </div>
          </div>
        ) : (
          <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-primary)]">{node.body}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[var(--text-secondary)]">
          <button
            type="button"
            onClick={handleLike}
            className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
          >
            <Heart className="h-3.5 w-3.5" />
            <span>{node.likeCount ?? 0}</span>
          </button>

          {depth < 2 ? (
            <button
              type="button"
              onClick={() => setReplyOpen((p) => !p)}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{t("reply")}</span>
            </button>
          ) : null}

          {isOwner ? (
            <button
              type="button"
              onClick={() => setEditOpen((p) => !p)}
              className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] cursor-pointer"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>{t("edit")}</span>
            </button>
          ) : null}

          {isOwner || isModerator ? (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t("delete")}</span>
            </button>
          ) : null}

          {user && !isOwner ? (
            <button
              type="button"
              onClick={() => onReportClick(node.id)}
              className="inline-flex items-center gap-1 hover:text-red-600 cursor-pointer"
            >
              <Flag className="h-3.5 w-3.5" />
              <span>{t("report")}</span>
            </button>
          ) : null}
        </div>

        <AnimatePresence>
          {replyOpen ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 overflow-hidden border-t border-[var(--border-color)] pt-3"
            >
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                rows={2}
                placeholder={t("writeComment")}
                className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-sm focus:border-[#14232D] focus:outline-none"
              />
              <div className="mt-2 flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setReplyOpen(false)}>
                  {t("cancel")}
                </Button>
                <Button size="sm" isLoading={submitting} onClick={handleReply}>
                  {t("post")}
                </Button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {/* Facebook-style nested vertical thread connector */}
      {node.children.length > 0 ? (
        <div className="ml-4 sm:ml-7 mt-2 space-y-2 border-l-2 border-[var(--border-color)] pl-3 sm:pl-5">
          {node.children.map((child) => (
            <CommentBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              articleId={articleId}
              highlightedCommentId={highlightedCommentId}
              onReplySubmit={onReplySubmit}
              onReportClick={onReportClick}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      ) : null}
    </motion.div>
  );
}

export function CommentTree({
  articleId,
  commentsEnabled,
}: {
  articleId: string;
  commentsEnabled: boolean;
}) {
  const t = useTranslations("article");
  const { user } = usePermission();
  const queryClient = useQueryClient();
  const [sort, setSort] = useState<"newest" | "most_liked">("newest");
  const [rootComment, setRootComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [reportTargetId, setReportTargetId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState("SPAM");
  const [reportDetails, setReportDetails] = useState("");
  const [highlightedCommentId, setHighlightedCommentId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["comments", articleId, sort],
    queryFn: () => communityService.getComments(articleId, sort),
  });

  useEffect(() => {
    if (!data?.items?.length || typeof window === "undefined") return;
    const hash = window.location.hash;
    if (!hash.startsWith("#comment-")) return;
    const targetId = hash.slice("#comment-".length);
    const timer = setTimeout(() => {
      const el = document.getElementById(`comment-${targetId}`);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        setHighlightedCommentId(targetId);
        setTimeout(() => setHighlightedCommentId(null), 2500);
      }
    }, 120);
    return () => clearTimeout(timer);
  }, [data?.items]);

  const tree = useMemo(() => buildCommentTree(data?.items || []), [data?.items]);

  const refreshComments = () => {
    queryClient.invalidateQueries({ queryKey: ["comments", articleId] });
  };

  const postMutation = useMutation({
    mutationFn: (payload: {
      parentCommentId?: string | null;
      body: string;
      guestName?: string;
      guestEmail?: string;
    }) => communityService.postComment({ articleId, ...payload }),
    onMutate: async (payload) => {
      if (!payload.parentCommentId) setRootComment("");
      await queryClient.cancelQueries({ queryKey: ["comments", articleId, sort] });
      const prev = queryClient.getQueryData<any>(["comments", articleId, sort]);
      const optimisticItem: CommentItem = {
        id: `temp-${Date.now()}`,
        articleId,
        userId: user?.id ?? null,
        guestName: user ? null : payload.guestName || guestName.trim() || "Guest",
        parentCommentId: payload.parentCommentId ?? null,
        body: payload.body,
        status: "VISIBLE",
        isEdited: false,
        createdAt: new Date().toISOString(),
        likeCount: 0,
        user: user
          ? {
              id: user.id,
              displayName: user.displayName,
              isVerifiedContributor: user.isVerifiedContributor,
            }
          : null,
      };
      queryClient.setQueryData(["comments", articleId, sort], (old: any) =>
        old ? { ...old, items: [optimisticItem, ...(old.items || [])] } : old
      );
      return { prev };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(["comments", articleId, sort], ctx.prev);
      }
      toast.error(getApiErrorMessage(err));
    },
    onSettled: () => {
      refreshComments();
    },
  });

  const handleReportSubmit = async () => {
    if (!reportTargetId) return;
    try {
      await communityService.submitReport({
        targetType: "COMMENT",
        targetId: reportTargetId,
        reason: reportReason as any,
        details: reportDetails || undefined,
      });
      toast.success("Report submitted for review");
      setReportTargetId(null);
      setReportDetails("");
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="mt-10 border-t border-[var(--border-color)] pt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-editorial text-xl font-bold">
          {t("comments")} ({data?.items.length ?? 0})
        </h2>
        <Tabs
          layoutId="commentSortTab"
          activeTab={sort}
          onChange={(v) => setSort(v as "newest" | "most_liked")}
          tabs={[
            { id: "newest", label: t("sortNewest") },
            { id: "most_liked", label: t("sortMostLiked") },
          ]}
        />
      </div>

      {!commentsEnabled ? (
        <p className="mt-4 border border-[var(--border-color)] bg-[var(--bg-secondary)] p-3 text-sm text-[var(--text-secondary)]">
          {t("commentsClosed")}
        </p>
      ) : (
        <div className="mt-4 space-y-2.5">
          {!user ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Your name *"
                maxLength={60}
                className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-[#14232D] focus:outline-none dark:focus:border-[#CFFF04]"
              />
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="Email (optional, not published)"
                maxLength={120}
                className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-2 text-sm focus:border-[#14232D] focus:outline-none dark:focus:border-[#CFFF04]"
              />
            </div>
          ) : null}
          <textarea
            value={rootComment}
            onChange={(e) => setRootComment(e.target.value)}
            rows={3}
            placeholder={t("writeComment")}
            className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-sm focus:border-[#14232D] focus:outline-none dark:focus:border-[#CFFF04]"
          />
          <div className="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              isLoading={postMutation.isPending}
              onClick={() => {
                if (!rootComment.trim()) return;
                if (!user && guestName.trim().length < 2) {
                  toast.error("Please enter your name (at least 2 characters)");
                  return;
                }
                postMutation.mutate({
                  body: rootComment.trim(),
                  ...(!user
                    ? {
                        guestName: guestName.trim(),
                        ...(guestEmail.trim() ? { guestEmail: guestEmail.trim() } : {}),
                      }
                    : {}),
                });
              }}
            >
              {t("post")}
            </Button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {isLoading ? (
          <p className="text-sm text-[var(--text-secondary)]">Loading comments...</p>
        ) : (
          tree.map((node) => (
            <CommentBranch
              key={node.id}
              node={node}
              depth={0}
              articleId={articleId}
              highlightedCommentId={highlightedCommentId}
              onReplySubmit={async (parentCommentId, body) => {
                if (!user && guestName.trim().length < 2) {
                  toast.error("Please enter your name in the comment box above first");
                  throw new Error("Guest name required");
                }
                await postMutation.mutateAsync({
                  parentCommentId,
                  body,
                  ...(!user
                    ? {
                        guestName: guestName.trim(),
                        ...(guestEmail.trim() ? { guestEmail: guestEmail.trim() } : {}),
                      }
                    : {}),
                });
              }}
              onReportClick={(id) => setReportTargetId(id)}
              onRefresh={refreshComments}
            />
          ))
        )}
      </div>

      <Modal
        isOpen={Boolean(reportTargetId)}
        onClose={() => setReportTargetId(null)}
        title="Report Comment"
      >
        <div className="space-y-4">
          <Select
            label="Reason"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            options={[
              { label: "Spam", value: "SPAM" },
              { label: "Harassment", value: "HARASSMENT" },
              { label: "Hate Speech", value: "HATE" },
              { label: "Misinformation", value: "MISINFORMATION" },
              { label: "Personal Information", value: "PERSONAL_INFO" },
              { label: "Other", value: "OTHER" },
            ]}
          />
          <textarea
            rows={3}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Optional details..."
            className="w-full border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReportTargetId(null)}>
              {t("cancel")}
            </Button>
            <Button variant="danger" onClick={handleReportSubmit}>
              Submit Report
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}
