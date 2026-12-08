"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Bell, Bookmark, FileEdit, FileText, Globe, RotateCcw, Shield } from "lucide-react";
import { usePermission } from "@/hooks/usePermission";
import { adminService } from "@/services/admin.service";
import { articleService } from "@/services/article.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export default function DashboardOverviewPage() {
  const locale = useLocale();
  const t = useTranslations("dashboard.overview");
  const queryClient = useQueryClient();
  const { user, can } = usePermission();
  const isEditorial = can("article:review");
  const isContributor = can("article:create_draft");

  const { data: adminDash } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.getDashboard(),
    enabled: isEditorial,
  });

  const { data: analytics } = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: () => adminService.getAnalytics(),
    enabled: isEditorial,
  });

  const handleResetViews = async () => {
    try {
      await adminService.resetViews();
      toast.success("View counts reset to 0");
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "analytics"] });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const { data: myArticlesData } = useQuery({
    queryKey: ["articles", "mine", "overview"],
    queryFn: () => articleService.getMyArticles(),
    enabled: isContributor,
  });

  const countForStatus = (statuses: string[]) =>
    (myArticlesData?.statusCounts || [])
      .filter((s) => statuses.includes(s.status))
      .reduce((acc, s) => acc + s._count.status, 0);

  const myTotalViews = (myArticlesData?.articles || []).reduce(
    (acc, a) => acc + (a.viewCount ?? 0),
    0
  );
  const revisionCount = countForStatus(["REVISION_REQUESTED"]);

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">
          {t("welcome", { name: user?.displayName || "" })}
        </h1>
        <div className="mt-2 flex flex-wrap gap-2">
          {user?.roles.map((role) => (
            <Badge key={role} variant="navy">
              {role}
            </Badge>
          ))}
          {user?.isVerifiedContributor ? (
            <Badge variant="lime">{t("verifiedContributor")}</Badge>
          ) : null}
        </div>
      </div>

      {/* Editorial / Admin Overview */}
      {isEditorial && adminDash ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t("platformOverview")}
            </h2>
            <Button size="sm" variant="outline" onClick={handleResetViews} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t("resetViews")}</span>
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("pendingReviews")}</p>
              <p className="mt-1 text-2xl font-bold">{adminDash.pendingReviews}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("openReports")}</p>
              <p className="mt-1 text-2xl font-bold">{adminDash.openReports}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("uniqueViews")}</p>
              <p className="mt-1 text-2xl font-bold">{adminDash.totalViews}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("registeredUsers")}</p>
              <p className="mt-1 text-2xl font-bold">{adminDash.totalUsers}</p>
            </div>
          </div>

          {analytics?.viewsByLocation?.length ? (
            <div className="border border-[var(--border-color)] p-4">
              <div className="mb-3 flex items-center gap-2">
                <Globe className="h-4 w-4 text-[var(--text-secondary)]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  {t("readerLocations")}
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {analytics.viewsByLocation.map(
                  (loc: { country: string; city: string | null; views: number }, idx: number) => (
                    <div
                      key={`${loc.country}-${loc.city || "any"}-${idx}`}
                      className="flex items-center justify-between border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs"
                    >
                      <span className="font-medium text-[var(--text-primary)]">
                        {loc.city ? `${loc.city}, ${loc.country}` : loc.country}
                      </span>
                      <Badge variant="navy">{loc.views}</Badge>
                    </div>
                  )
                )}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Contributor Overview */}
      {isContributor ? (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-secondary)]">
              {t("contributorWorkspace")}
            </h2>
            <div className="flex gap-2">
              <Link href={`/${locale}/dashboard/newsroom/new`}>
                <Button size="sm" variant="primary" className="gap-1.5">
                  <FileEdit className="h-3.5 w-3.5" />
                  <span>{t("writeArticle")}</span>
                </Button>
              </Link>
              <Link href={`/${locale}/dashboard/newsroom`}>
                <Button size="sm" variant="outline" className="gap-1.5">
                  <FileText className="h-3.5 w-3.5" />
                  <span>{t("myArticles")}</span>
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("drafts")}</p>
              <p className="mt-1 text-2xl font-bold">{countForStatus(["DRAFT"])}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("inReview")}</p>
              <p className="mt-1 text-2xl font-bold">
                {countForStatus(["SUBMITTED", "IN_REVIEW", "APPROVED", "SCHEDULED"])}
              </p>
            </div>
            <div
              className={`border p-4 ${
                revisionCount > 0
                  ? "border-[#14232D] bg-[#CFFF04]/15 dark:border-[#CFFF04]"
                  : "border-[var(--border-color)]"
              }`}
            >
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("revisionNeeded")}</p>
              <p className="mt-1 text-2xl font-bold">{revisionCount}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("published")}</p>
              <p className="mt-1 text-2xl font-bold">{countForStatus(["PUBLISHED"])}</p>
            </div>
            <div className="border border-[var(--border-color)] p-4">
              <p className="text-xs uppercase text-[var(--text-secondary)]">{t("myArticleViews")}</p>
              <p className="mt-1 text-2xl font-bold">{myTotalViews}</p>
            </div>
          </div>
        </section>
      ) : null}

      {/* Reader Quick Links */}
      {!isEditorial && !isContributor ? (
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href={`/${locale}/dashboard/bookmarks`}
            className="border border-[var(--border-color)] p-4 hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <Bookmark className="h-5 w-5 text-[var(--text-primary)]" />
            <p className="mt-2 font-bold">{t("savedBookmarks")}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t("savedBookmarksDesc")}</p>
          </Link>
          <Link
            href={`/${locale}/dashboard/notifications`}
            className="border border-[var(--border-color)] p-4 hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <Bell className="h-5 w-5 text-[var(--text-primary)]" />
            <p className="mt-2 font-bold">{t("notificationsTitle")}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t("notificationsDesc")}</p>
          </Link>
          <Link
            href={`/${locale}/dashboard/profile`}
            className="border border-[var(--border-color)] p-4 hover:bg-[var(--bg-secondary)] transition-colors"
          >
            <Shield className="h-5 w-5 text-[var(--text-primary)]" />
            <p className="mt-2 font-bold">{t("profileTitle")}</p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t("profileDesc")}</p>
          </Link>
        </section>
      ) : null}
    </div>
  );
}
