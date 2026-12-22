"use client";

import { useId } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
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
  ImageIcon,
  LayoutDashboard,
  MessageSquareWarning,
  ScrollText,
  Settings,
  Shield,
  Users,
} from "lucide-react";

interface NavItem {
  key: string;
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
  const t = useTranslations("dashboard");
  const pathname = usePathname();
  const pillId = useId();
  const { user, can } = usePermission();

  const { data: notifData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => communityService.getNotifications(),
    enabled: Boolean(user),
  });
  const unreadCount = notifData?.unreadCount ?? 0;

  const items: NavItem[] = [
    { key: "overview", label: t("nav.overview"), href: `/${locale}/dashboard`, icon: LayoutDashboard },
    { key: "bookmarks", label: t("nav.bookmarks"), href: `/${locale}/dashboard/bookmarks`, icon: Bookmark },
    { key: "notifications", label: t("nav.notifications"), href: `/${locale}/dashboard/notifications`, icon: Bell },
    { key: "profile", label: t("nav.profile"), href: `/${locale}/dashboard/profile`, icon: Shield },
    {
      key: "myArticles",
      label: t("nav.myArticles"),
      href: `/${locale}/dashboard/newsroom`,
      icon: FileText,
      perm: "article:create_draft",
    },
    {
      key: "writeArticle",
      label: t("nav.writeArticle"),
      href: `/${locale}/dashboard/newsroom/new`,
      icon: FileEdit,
      perm: "article:create_draft",
    },
    {
      key: "editorialQueue",
      label: t("nav.editorialQueue"),
      href: `/${locale}/dashboard/admin/queue`,
      icon: FileText,
      perm: "article:review",
    },
    {
      key: "homepageCuration",
      label: t("nav.homepageCuration"),
      href: `/${locale}/dashboard/admin/homepage`,
      icon: Home,
      perm: "homepage:curate",
    },
    {
      key: "moderation",
      label: t("nav.moderation"),
      href: `/${locale}/dashboard/admin/moderation`,
      icon: MessageSquareWarning,
      perm: "comment:moderate",
    },
    {
      key: "users",
      label: t("nav.users"),
      href: `/${locale}/dashboard/admin/users`,
      icon: Users,
      perm: "user:manage_roles",
    },
    {
      key: "categories",
      label: t("nav.categories"),
      href: `/${locale}/dashboard/admin/categories`,
      icon: FolderTree,
      perm: "category:manage",
    },
    {
      key: "media",
      label: t("nav.media"),
      href: `/${locale}/dashboard/admin/media`,
      icon: ImageIcon,
      perm: "media:upload",
    },
    {
      key: "settings",
      label: t("nav.settings"),
      href: `/${locale}/dashboard/admin/settings`,
      icon: Settings,
      perm: "system:settings",
    },
    {
      key: "auditLogs",
      label: t("nav.auditLogs"),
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
          <span className="flex items-center dark:bg-white dark:px-1 dark:py-0.5">
            <Image
              src="/logo.jpg"
              alt="STNN reports"
              width={2000}
              height={666}
              className="h-5 w-auto object-contain"
            />
          </span>
          <span className="bg-[#14232D] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#CFFF04]">
            {t("studio")}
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
                "relative flex items-center gap-2.5 px-3 py-2 text-sm font-medium transition-colors duration-150",
                active
                  ? "text-white dark:text-[#14232D]"
                  : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
              )}
            >
              {active ? (
                <motion.span
                  layoutId={`sidebar-active-${pillId}`}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-0 bg-[#14232D] dark:bg-[#CFFF04]"
                />
              ) : null}
              <Icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10 flex-1">{item.label}</span>
              {item.key === "notifications" && unreadCount > 0 ? (
                <span
                  className={cn(
                    "relative z-10 ml-auto inline-flex min-w-5 items-center justify-center px-1.5 py-0.5 text-[11px] font-bold transition-colors",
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
          <span>{t("backToSite")}</span>
        </Link>
      </div>
    </aside>
  );
}
