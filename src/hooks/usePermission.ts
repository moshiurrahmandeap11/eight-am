"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { hasAnyPermission, hasPermission, hasRole, RoleName } from "@/lib/permissions";

export function usePermission() {
  const { user, isLoading } = useAuth();

  return {
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    roles: user?.roles ?? [],
    permissions: user?.permissions ?? [],
    can: (perm: string) => hasPermission(user?.permissions, perm),
    canAny: (perms: string[]) => hasAnyPermission(user?.permissions, perms),
    hasRole: (allowed: RoleName[]) => hasRole(user?.roles, allowed),
  };
}
