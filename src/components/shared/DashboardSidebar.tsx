"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { usePermission } from "@/hooks/usePermission";
import { communityService } from "@/services/community.service";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Bell,
  Bookmark,
  FileEdit,
  FileText,
  FolderTree,
  Home,
  LayoutDashboard,
  MessageSquareWarning,
  ScrollText,
  Settings,
  Shield,
  Users,
} from "lucide-react";

interface NavItem {
  label: string;
  href: string;
  icon: any;
  perm?: string;
}

export function DashboardSidebar({
  onNavigate,
  className,
}: {
  onNavigate?: () => void;
  className?: string;
}) {
  const locale = useLocale();
  const pathname = usePathname();
  const { user, can } = usePermission();

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => communityService.getNotifications(),
    enabled: Boolean(user),
  });
  const unreadCount = notifData?.unreadCount ?? 0;

  const items: NavItem[] = [
    { label: "Overview", href: `/${locale}/dashboard`, icon: LayoutDashboard },
    { label: "Bookmarks", href: `/${locale}/dashboard/bookmarks`, icon: Bookmark },
    { label: "Notifications", href: `/${locale}/dashboard/notifications`, icon: Bell },
    { label: "Profile & MFA", href: `/${locale}/dashboard/profile`, icon: Shield },
    {
      label: "My Articles",
      href: `/${locale}/dashboard/newsroom`,
      icon: FileText,
      perm: "article:create_draft",
    },
    {
      label: "Write Article",
      href: `/${locale}/dashboard/newsroom/new`,
      icon: FileEdit,
      perm: "article:create_draft",
    },
    {
      label: "Editorial Queue",
      href: `/${locale}/dashboard/admin/queue`,
      icon: FileText,
      perm: "article:review",
    },
    {
      label: "Homepage Curation",
      href: `/${locale}/dashboard/admin/homepage`,
      icon: Home,
      perm: "homepage:curate",
    },
    {
      label: "Moderation & Reports",
      href: `/${locale}/dashboard/admin/moderation`,
      icon: MessageSquareWarning,
      perm: "comment:moderate",
    },
    {
      label: "Users & Roles",
      href: `/${locale}/dashboard/admin/users`,
      icon: Users,
      perm: "user:manage_roles",
    },
    {
      label: "Categories & Tags",
      href: `/${locale}/dashboard/admin/categories`,
      icon: FolderTree,
      perm: "category:manage",
    },
    {
      label: "Policies & Settings",
      href: `/${locale}/dashboard/admin/settings`,
      icon: Settings,
      perm: "system:settings",
    },
    {
      label: "Audit Logs",
      href: `/${locale}/dashboard/admin/audit-logs`,
      icon: ScrollText,
      perm: "system:settings",
    },
  ];

  const visibleItems = items.filter((item) => !item.perm || can(item.perm));

  return (
    <aside
      className={cn(
        "flex h-full w-64 shrink-0 flex-col border-r border-[var(--border-color)] bg-[var(--bg-primary)]",
        className
      )}
    >
      <div className="flex h-14 items-center border-b border-[var(--border-color)] px-5">
        <Link href={`/${locale}/dashboard`} onClick={onNavigate} className="flex items-center gap-2">
          <span className="font-editorial text-lg font-black tracking-tight text-[var(--text-primary)]">
            8AM NEWS
          </span>
          <span className="bg-[#14232D] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#CFFF04]">
            Studio
          </span>
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[#14232D] text-white dark:bg-[#CFFF04] dark:text-[#14232D]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.label === "Notifications" && unreadCount > 0 ? (
                <span
                  className={cn(
                    "ml-auto inline-flex min-w-5 items-center justify-center px-1.5 py-0.5 text-[11px] font-bold",
                    active
                      ? "bg-white text-[#14232D] dark:bg-[#14232D] dark:text-[#CFFF04]"
                      : "bg-[#CFFF04] text-[#14232D]"
                  )}
                >
                  {unreadCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[var(--border-color)] p-3">
        <Link
          href={`/${locale}`}
          onClick={onNavigate}
          className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Public Site</span>
        </Link>
      </div>
    </aside>
  );
}
