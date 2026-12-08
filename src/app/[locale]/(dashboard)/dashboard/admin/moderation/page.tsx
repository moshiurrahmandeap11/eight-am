"use client";

import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { communityService } from "@/services/community.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

export default function ModerationPage() {
  const { data: reports = [], isLoading, refetch } = useQuery({
    queryKey: ["moderation", "reports"],
    queryFn: () => communityService.getReports(),
  });

  const resolve = async (id: string, status: "RESOLVED" | "DISMISSED") => {
    try {
      await communityService.resolveReport(id, { status, resolutionNote: `Marked ${status}` });
      toast.success(`Report ${status.toLowerCase()}`);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="font-editorial text-2xl font-bold border-b border-[var(--border-color)] pb-3">
        Moderation & Reports Queue
      </h1>
      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading reports...</p>
      ) : reports.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)]">No reports in queue.</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {reports.map((rep) => (
            <div key={rep.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant={rep.status === "OPEN" ? "lime" : "outline"}>{rep.status}</Badge>
                  <Badge variant="navy">{rep.reason}</Badge>
                </div>
                <p className="mt-1 text-sm">
                  Reported by <strong>{rep.reporter?.displayName}</strong> · Target: {rep.targetType}
                </p>
                {rep.details ? (
                  <p className="text-xs text-[var(--text-secondary)]">{rep.details}</p>
                ) : null}
              </div>
              {rep.status === "OPEN" ? (
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => resolve(rep.id, "RESOLVED")}>
                    Resolve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => resolve(rep.id, "DISMISSED")}>
                    Dismiss
                  </Button>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
