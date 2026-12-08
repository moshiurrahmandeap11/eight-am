"use client";

import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { communityService } from "@/services/community.service";
import { formatNewsDate } from "@/lib/locale";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function NotificationsPage() {
  const locale = useLocale();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => communityService.getNotifications(),
  });

  const markAll = async () => {
    await communityService.markAllNotificationsRead();
    toast.success("All marked as read");
    refetch();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
        <h1 className="font-editorial text-2xl font-bold">
          Notifications ({data?.unreadCount ?? 0} unread)
        </h1>
        <Button variant="outline" size="sm" onClick={markAll}>
          Mark All Read
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading...</p>
      ) : (data?.items || []).length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No notifications.</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.items || []).map((n) => (
            <div key={n.id} className="py-3 flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <Badge variant={n.isRead ? "outline" : "lime"}>{n.type}</Badge>
                <span className="text-xs text-[var(--text-secondary)]">
                  {formatNewsDate(n.createdAt, locale)}
                </span>
              </div>
              <p className="text-sm">{n.message}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
