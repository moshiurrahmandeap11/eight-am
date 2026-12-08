"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { adminService } from "@/services/admin.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

const ROLES = [
  "REGISTERED_READER",
  "CONTRIBUTOR",
  "COPY_EDITOR",
  "SECTION_EDITOR",
  "MANAGING_EDITOR",
  "EDITOR_IN_CHIEF",
  "COMMENT_MODERATOR",
  "ADMIN",
];

export default function UsersAdminPage() {
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("CONTRIBUTOR");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "users", search],
    queryFn: () => adminService.listUsers(1, search || undefined),
  });

  const handleAssign = async (userId: string) => {
    try {
      await adminService.assignRole(userId, selectedRole);
      toast.success(`Assigned ${selectedRole}`);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleVerify = async (userId: string, next: boolean) => {
    try {
      await adminService.verifyContributor(userId, next);
      toast.success(next ? "Contributor verified" : "Verification removed");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleStatus = async (userId: string, status: string) => {
    try {
      await adminService.updateUserStatus(userId, status);
      toast.success(`User marked ${status}`);
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <h1 className="font-editorial text-2xl font-bold">Users & Role Management</h1>
        <div className="flex flex-wrap gap-3">
          <Input
            placeholder="Search email or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="w-56"
          />
          <Select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            containerClassName="w-48"
            options={ROLES.map((r) => ({ label: r, value: r }))}
          />
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading users...</p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {(data?.data || []).map((u) => (
            <div key={u.id} className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{u.displayName}</span>
                  <span className="text-xs text-[var(--text-secondary)]">{u.email}</span>
                  <Badge variant={u.status === "ACTIVE" ? "outline" : "navy"}>{u.status}</Badge>
                  {u.isVerifiedContributor ? <Badge variant="lime">Verified</Badge> : null}
                </div>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {(u.userRoles || []).map((ur: any, i: number) => (
                    <Badge key={i} variant="navy">
                      {ur.role.name}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => handleAssign(u.id)}>
                  + {selectedRole}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleVerify(u.id, !u.isVerifiedContributor)}
                >
                  {u.isVerifiedContributor ? "Unverify" : "Verify Contributor"}
                </Button>
                <Button
                  size="sm"
                  variant={u.status === "ACTIVE" ? "danger" : "accent"}
                  onClick={() => handleStatus(u.id, u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE")}
                >
                  {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
