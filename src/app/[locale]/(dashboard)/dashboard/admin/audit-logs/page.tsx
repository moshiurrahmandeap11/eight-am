"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { adminService } from "@/services/admin.service";
import { formatNewsDate } from "@/lib/locale";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function AuditLogsPage() {
  const locale = useLocale();
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin", "audit-logs", page],
    queryFn: () => adminService.getAuditLogs(page),
  });

  return (
    <div className="space-y-4">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        System Audit Logs
      </h1>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading logs...</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.data || []).map((log) => (
            <div key={log.id} className="py-3 text-xs sm:text-sm flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="navy">{log.action}</Badge>
                <span>{log.objectType}</span>
                {log.actor ? (
                  <span className="text-[var(--text-secondary)]">by {log.actor.displayName}</span>
                ) : null}
              </div>
              <span className="text-xs text-[var(--text-secondary)]">
                {formatNewsDate(log.createdAt, locale)}
              </span>
            </div>
          ))}
        </div>
      )}

      {data?.meta && data.meta.totalPages > 1 ? (
        <div className="flex gap-2 pt-2">
          <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={page >= data.meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      ) : null}
    </div>
  );
}
