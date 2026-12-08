"use client";

import { useQuery } from "@tanstack/react-query";
import { usePermission } from "@/hooks/usePermission";
import { adminService } from "@/services/admin.service";
import { Badge } from "@/components/ui/Badge";

export default function DashboardOverviewPage() {
  const { user, can } = usePermission();
  const isEditorial = can("article:review");

  const { data: adminDash } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.getDashboard(),
    enabled: isEditorial,
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">Welcome, {user?.displayName}</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          {user?.roles.map((role) => (
            <Badge key={role} variant="navy">
              {role}
            </Badge>
          ))}
          {user?.isVerifiedContributor ? <Badge variant="lime">Verified Contributor</Badge> : null}
        </div>
      </div>

      {isEditorial && adminDash ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="border border-[var(--border-color)] p-4">
            <p className="text-xs uppercase text-[var(--text-secondary)]">Pending Reviews</p>
            <p className="mt-1 text-2xl font-bold">{adminDash.pendingReviews}</p>
          </div>
          <div className="border border-[var(--border-color)] p-4">
            <p className="text-xs uppercase text-[var(--text-secondary)]">Open Reports</p>
            <p className="mt-1 text-2xl font-bold">{adminDash.openReports}</p>
          </div>
          <div className="border border-[var(--border-color)] p-4">
            <p className="text-xs uppercase text-[var(--text-secondary)]">Total Views</p>
            <p className="mt-1 text-2xl font-bold">{adminDash.totalViews}</p>
          </div>
          <div className="border border-[var(--border-color)] p-4">
            <p className="text-xs uppercase text-[var(--text-secondary)]">Registered Users</p>
            <p className="mt-1 text-2xl font-bold">{adminDash.totalUsers}</p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-[var(--text-secondary)]">
          Use the workspace navigation to manage your saved bookmarks, notifications, profile security, and editorial submissions.
        </p>
      )}
    </div>
  );
}
