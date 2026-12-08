"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ArrowUpRight } from "lucide-react";
import { communityService } from "@/services/community.service";
import { formatNewsDate } from "@/lib/locale";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface NotificationItem {
  id: string;
  type: string;
  message: string;
  referenceUrl?: string | null;
  isRead: boolean;
  createdAt: string;
}

function resolveNotificationHref(referenceUrl: string, locale: string): string {
  let path = referenceUrl.trim();
  if (path.startsWith("/newsroom/articles/")) {
    path = path.replace("/newsroom/articles/", "/dashboard/newsroom/");
  }
  if (path.startsWith(`/${locale}/`) || path === `/${locale}`) {
    return path;
  }
  return `/${locale}${path.startsWith("/") ? path : `/${path}`}`;
}

export default function NotificationsPage() {
  const locale = useLocale();
  const t = useTranslations("dashboard.notifications");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => communityService.getNotifications(),
  });

  const markAll = async () => {
    queryClient.setQueryData(["notifications"], (old: { unreadCount: number; items: NotificationItem[] } | undefined) =>
      old
        ? {
            unreadCount: 0,
            items: old.items.map((item) => ({ ...item, isRead: true })),
          }
        : old
    );
    await communityService.markAllNotificationsRead();
    toast.success("All marked as read");
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const handleNotificationClick = (n: NotificationItem) => {
    if (!n.isRead) {
      queryClient.setQueryData(
        ["notifications"],
        (old: { unreadCount: number; items: NotificationItem[] } | undefined) => {
          if (!old) return old;
          const target = old.items.find((item) => item.id === n.id);
          const wasUnread = target ? !target.isRead : true;
          return {
            unreadCount: wasUnread ? Math.max(0, (old.unreadCount ?? 0) - 1) : old.unreadCount,
            items: old.items.map((item) =>
              item.id === n.id ? { ...item, isRead: true } : item
            ),
          };
        }
      );

      void communityService
        .markNotificationRead(n.id)
        .catch(() => {})
        .finally(() => {
          queryClient.invalidateQueries({ queryKey: ["notifications"] });
        });
    }

    if (n.referenceUrl) {
      router.push(resolveNotificationHref(n.referenceUrl, locale));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
        <h1 className="font-editorial text-2xl font-bold">
          {t("title")} ({data?.unreadCount ?? 0} {t("unread")})
        </h1>
        <Button variant="outline" size="sm" onClick={markAll}>
          {t("markAllRead")}
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">{t("loading")}</p>
      ) : (data?.items || []).length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">{t("empty")}</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.items || []).map((n: NotificationItem) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleNotificationClick(n)}
              className={`w-full text-left py-3 px-3 flex items-start justify-between gap-3 transition-colors cursor-pointer hover:bg-[var(--bg-secondary)] ${
                n.isRead ? "opacity-75" : "bg-[#CFFF04]/5"
              }`}
            >
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  {!n.isRead ? (
                    <span
                      className="h-2 w-2 rounded-full bg-[#CFFF04] ring-1 ring-[#14232D]"
                      aria-label="Unread"
                    />
                  ) : null}
                  <Badge variant={n.isRead ? "outline" : "lime"}>{n.type}</Badge>
                  <span className="text-xs text-[var(--text-secondary)]">
                    {formatNewsDate(n.createdAt, locale)}
                  </span>
                </div>
                <p className={`text-sm ${n.isRead ? "" : "font-medium"}`}>{n.message}</p>
              </div>
              {n.referenceUrl ? (
                <ArrowUpRight className="h-4 w-4 shrink-0 mt-1 text-[var(--text-secondary)]" />
              ) : null}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
