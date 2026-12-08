"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { usePermission } from "@/hooks/usePermission";
import { cn } from "@/lib/utils";
import {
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

export function DashboardSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const locale = useLocale();
  const pathname = usePathname();
  const { can } = usePermission();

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
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-color)] bg-[var(--bg-primary)]">
      <div className="p-4">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
          Workspace Navigation
        </p>
        <nav className="flex flex-row lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 px-3 py-2 text-xs sm:text-sm font-medium transition-colors",
                  active
                    ? "bg-[#14232D] text-white dark:bg-[#CFFF04] dark:text-[#14232D]"
                    : "text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
