"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ChevronDown, ChevronUp, Info, ShieldCheck, UserCog, X } from "lucide-react";
import { adminService } from "@/services/admin.service";
import { categoryService } from "@/services/category.service";
import { getApiErrorMessage } from "@/lib/axios";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

interface RoleMeta {
  name: string;
  step: string;
  label: string;
  description: string;
  supportsCategoryScope?: boolean;
}

const ROLE_HIERARCHY: RoleMeta[] = [
  {
    name: "REGISTERED_READER",
    step: "Step 1 · Reader",
    label: "Registered Reader",
    description: "Manage profile, react to articles, bookmark, comment, reply and report content.",
  },
  {
    name: "CONTRIBUTOR",
    step: "Step 2 · Writer",
    label: "Contributor / Journalist",
    description: "Create & edit own drafts, upload media, submit articles for review and view own stats.",
  },
  {
    name: "COPY_EDITOR",
    step: "Step 3 · Review",
    label: "Copy Editor / Fact-checker",
    description: "Review text, grammar, sources and factual support; add internal editorial notes.",
  },
  {
    name: "SECTION_EDITOR",
    step: "Step 4 · Section",
    label: "Section Editor",
    description: "Review, edit, approve/reject submissions and moderate comments in assigned section.",
    supportsCategoryScope: true,
  },
  {
    name: "MANAGING_EDITOR",
    step: "Step 5 · Newsroom",
    label: "Managing Editor",
    description: "Manage editorial queue, assign stories, schedule/publish articles and curate homepage.",
  },
  {
    name: "EDITOR_IN_CHIEF",
    step: "Step 6 · Top Editorial",
    label: "Editor-in-Chief",
    description: "Full editorial control: appoint section editors, approve sensitive stories and corrections.",
  },
  {
    name: "COMMENT_MODERATOR",
    step: "Parallel · Community",
    label: "Comment Moderator",
    description: "Review reported comments, hide/remove/restore comments and warn or suspend users.",
  },
  {
    name: "ADMIN",
    step: "Parallel · System",
    label: "Administrator",
    description: "Manage accounts, roles, categories, policies, security and system settings.",
  },
];

interface UserRoleEntry {
  role: { name: string };
  scopedCategoryId?: string | null;
  scopedCategory?: { id: string; slug: string; nameEn: string } | null;
}

interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  status: string;
  isVerifiedContributor?: boolean;
  userRoles?: UserRoleEntry[];
}

export default function UsersAdminPage() {
  const t = useTranslations("dashboard.users");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [guideOpen, setGuideOpen] = useState(false);

  const [managingUser, setManagingUser] = useState<AdminUser | null>(null);
  const [sectionCategoryId, setSectionCategoryId] = useState<string>("");
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [suspendTarget, setSuspendTarget] = useState<AdminUser | null>(null);
  const [suspendReason, setSuspendReason] = useState("");

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["admin", "users", search],
    queryFn: () => adminService.listUsers(1, search || undefined),
  });

  const { data: categories } = useQuery({
    queryKey: ["categories", "all-for-roles"],
    queryFn: () => categoryService.listPublic(true),
  });

  const users: AdminUser[] = useMemo(() => {
    const raw: AdminUser[] = (data?.data as AdminUser[]) || [];
    if (roleFilter === "ALL") return raw;
    return raw.filter((u) => (u.userRoles || []).some((ur) => ur.role.name === roleFilter));
  }, [data?.data, roleFilter]);

  // Keep modal user synced with latest refetched data
  const activeModalUser = useMemo(() => {
    if (!managingUser) return null;
    return ((data?.data as AdminUser[]) || []).find((u) => u.id === managingUser.id) || managingUser;
  }, [data?.data, managingUser]);

  const handleAssign = async (userId: string, roleName: string, scopedCategoryId?: string | null) => {
    const key = `${userId}:${roleName}:add`;
    setBusyKey(key);
    try {
      await adminService.assignRole(userId, roleName, scopedCategoryId || null);
      toast.success(`Assigned ${roleName}`);
      await refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusyKey(null);
    }
  };

  const handleRemove = async (userId: string, roleName: string, scopedCategoryId?: string | null) => {
    const key = `${userId}:${roleName}:${scopedCategoryId || "global"}:del`;
    setBusyKey(key);
    try {
      await adminService.removeRole(userId, roleName, scopedCategoryId || null);
      toast.success(`Removed ${roleName}`);
      await refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setBusyKey(null);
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

  const handleActivate = async (userId: string) => {
    try {
      await adminService.updateUserStatus(userId, "ACTIVE");
      toast.success("User activated");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  const handleConfirmSuspend = async () => {
    if (!suspendTarget) return;
    try {
      await adminService.updateUserStatus(
        suspendTarget.id,
        "SUSPENDED",
        suspendReason.trim() || "Suspended by administrator"
      );
      toast.success(`${suspendTarget.displayName} suspended`);
      setSuspendTarget(null);
      setSuspendReason("");
      refetch();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[var(--border-color)] pb-4">
        <div>
          <h1 className="font-editorial text-2xl font-bold">{t("title")}</h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">{t("subtitle")}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Input
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            containerClassName="w-56"
          />
          <Select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            containerClassName="w-48"
            options={[
              { label: t("allRoles"), value: "ALL" },
              ...ROLE_HIERARCHY.map((r) => ({ label: r.label, value: r.name })),
            ]}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={() => setGuideOpen((prev) => !prev)}
            className="gap-1.5"
          >
            <Info className="h-3.5 w-3.5" />
            <span>{t("roleGuide")}</span>
            {guideOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Collapsible Bottom-to-Top Role Hierarchy Guide */}
      {guideOpen ? (
        <div className="border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
            Newsroom Role Hierarchy (Bottom to Upper Step)
          </p>
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            <strong>Visitor (Unauthenticated):</strong> Browse public pages, search and share links only.
          </p>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {ROLE_HIERARCHY.map((r) => (
              <div
                key={r.name}
                className="border border-[var(--border-color)] bg-[var(--bg-primary)] p-3"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                  {r.step}
                </p>
                <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">{r.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {r.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Users List */}
      {isLoading ? (
        <p className="text-sm text-[var(--text-secondary)]">Loading users...</p>
      ) : users.length === 0 ? (
        <p className="border border-[var(--border-color)] p-6 text-center text-sm text-[var(--text-secondary)]">
          No users match the current filter.
        </p>
      ) : (
        <div className="divide-y divide-[var(--border-color)]">
          {users.map((u) => (
            <div
              key={u.id}
              className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--text-primary)]">{u.displayName}</span>
                  <span className="text-xs text-[var(--text-secondary)]">{u.email}</span>
                  <Badge variant={u.status === "ACTIVE" ? "outline" : "navy"}>{u.status}</Badge>
                  {u.isVerifiedContributor ? <Badge variant="lime">Verified</Badge> : null}
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(u.userRoles || []).map((ur, i) => (
                    <span
                      key={`${ur.role.name}-${ur.scopedCategoryId || "global"}-${i}`}
                      className="inline-flex items-center gap-1 bg-[#14232D] px-2 py-0.5 text-[11px] font-semibold text-white"
                    >
                      <span>
                        {ur.role.name}
                        {ur.scopedCategory ? ` · ${ur.scopedCategory.nameEn}` : ""}
                      </span>
                      <button
                        type="button"
                        title={`Remove ${ur.role.name}`}
                        disabled={busyKey !== null}
                        onClick={() => handleRemove(u.id, ur.role.name, ur.scopedCategoryId)}
                        className="ml-0.5 rounded p-0.5 text-white/70 hover:bg-white/20 hover:text-white cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    setManagingUser(u);
                    setSectionCategoryId("");
                  }}
                  className="gap-1.5"
                >
                  <UserCog className="h-3.5 w-3.5" />
                  <span>{t("manageRoles")}</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleVerify(u.id, !u.isVerifiedContributor)}
                  className="gap-1.5"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>{u.isVerifiedContributor ? t("unverify") : t("verify")}</span>
                </Button>
                {u.status === "ACTIVE" ? (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setSuspendTarget(u);
                      setSuspendReason("");
                    }}
                  >
                    {t("suspend")}
                  </Button>
                ) : (
                  <Button size="sm" variant="accent" onClick={() => handleActivate(u.id)}>
                    {t("activate")}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Manage Roles Modal */}
      <Modal
        isOpen={Boolean(activeModalUser)}
        onClose={() => setManagingUser(null)}
        title={activeModalUser ? `Manage Roles — ${activeModalUser.displayName}` : "Manage Roles"}
        className="max-w-2xl"
      >
        {activeModalUser ? (
          <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
            {ROLE_HIERARCHY.map((roleMeta) => {
              const matchingRoles = (activeModalUser.userRoles || []).filter(
                (ur) => ur.role.name === roleMeta.name
              );
              const isAssigned = matchingRoles.length > 0;

              return (
                <div
                  key={roleMeta.name}
                  className="flex flex-col gap-2 border border-[var(--border-color)] p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-secondary)]">
                        {roleMeta.step}
                      </span>
                      {isAssigned ? <Badge variant="lime">Active</Badge> : null}
                    </div>
                    <p className="text-sm font-bold text-[var(--text-primary)]">{roleMeta.label}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{roleMeta.description}</p>

                    {roleMeta.supportsCategoryScope ? (
                      <div className="pt-2 flex flex-wrap items-center gap-2">
                        <Select
                          value={sectionCategoryId}
                          onChange={(e) => setSectionCategoryId(e.target.value)}
                          containerClassName="w-52"
                          options={[
                            { label: "All Sections (Global)", value: "" },
                            ...(categories || []).map((c) => ({
                              label: c.nameEn,
                              value: c.id,
                            })),
                          ]}
                        />
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {roleMeta.supportsCategoryScope ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyKey !== null}
                        onClick={() =>
                          handleAssign(activeModalUser.id, roleMeta.name, sectionCategoryId || null)
                        }
                      >
                        + Add Scope
                      </Button>
                    ) : isAssigned ? (
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={busyKey !== null}
                        onClick={() => handleRemove(activeModalUser.id, roleMeta.name)}
                      >
                        Remove
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="primary"
                        disabled={busyKey !== null}
                        onClick={() => handleAssign(activeModalUser.id, roleMeta.name)}
                      >
                        Assign
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}
      </Modal>

      {/* Suspend Reason Modal */}
      <Modal
        isOpen={Boolean(suspendTarget)}
        onClose={() => setSuspendTarget(null)}
        title={suspendTarget ? `Suspend ${suspendTarget.displayName}` : "Suspend User"}
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)]">
            Provide a reason for suspending this account. This action is recorded in the audit log.
          </p>
          <Input
            label="Reason"
            placeholder="e.g. Repeated policy violation or spam comments"
            value={suspendReason}
            onChange={(e) => setSuspendReason(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSuspendTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" variant="danger" onClick={handleConfirmSuspend}>
              Confirm Suspend
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
