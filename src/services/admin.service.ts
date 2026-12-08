import { axiosInstance } from "@/lib/axios";
import { ApiResponse } from "@/types";

export const adminService = {
  translateText: async (payload: {
    text: string;
    fromLocale: "EN" | "RU";
    toLocale: "EN" | "RU";
  }) => {
    const { data } = await axiosInstance.post<ApiResponse<{ translatedText: string }>>(
      "/admin/translate",
      payload
    );
    return data.data.translatedText;
  },

  getPolicyPage: async (slug: string) => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ slug: string; titleEn: string; titleRu: string; bodyHtmlEn: string; bodyHtmlRu: string; updatedAt: string }>
    >(`/admin/policies/${slug}`);
    return data.data;
  },

  updatePolicyPage: async (slug: string, payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.put<ApiResponse<unknown>>(
      `/admin/policies/${slug}`,
      payload
    );
    return data.data;
  },

  getPublicSettings: async () => {
    const { data } = await axiosInstance.get<ApiResponse<any>>("/admin/settings/public");
    return data.data;
  },

  updateSettings: async (payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.put<ApiResponse<any>>("/admin/settings", payload);
    return data.data;
  },

  getDashboard: async () => {
    const { data } = await axiosInstance.get<ApiResponse<any>>("/admin/dashboard");
    return data.data;
  },

  getAnalytics: async () => {
    const { data } = await axiosInstance.get<ApiResponse<any>>("/admin/analytics");
    return data.data;
  },

  resetViews: async (articleId?: string) => {
    const { data } = await axiosInstance.post<ApiResponse<null>>("/admin/views/reset", {
      ...(articleId ? { articleId } : {}),
    });
    return data;
  },

  getAuditLogs: async (page = 1, action?: string) => {
    const { data } = await axiosInstance.get<ApiResponse<any[]>>("/admin/audit-logs", {
      params: { page, ...(action ? { action } : {}) },
    });
    return data;
  },

  listUsers: async (page = 1, search?: string) => {
    const { data } = await axiosInstance.get<ApiResponse<any[]>>("/users", {
      params: { page, ...(search ? { search } : {}) },
    });
    return data;
  },

  assignRole: async (userId: string, roleName: string, scopedCategoryId?: string | null) => {
    const { data } = await axiosInstance.post<ApiResponse<unknown>>(`/users/${userId}/roles`, {
      roleName,
      scopedCategoryId,
    });
    return data.data;
  },

  removeRole: async (userId: string, roleName: string, scopedCategoryId?: string | null) => {
    const { data } = await axiosInstance.delete<ApiResponse<unknown>>(`/users/${userId}/roles`, {
      data: { roleName, scopedCategoryId: scopedCategoryId ?? null },
    });
    return data.data;
  },

  updateUserStatus: async (userId: string, status: string, reason?: string) => {
    const { data } = await axiosInstance.patch<ApiResponse<unknown>>(`/users/${userId}/status`, {
      status,
      reason,
    });
    return data.data;
  },

  verifyContributor: async (userId: string, isVerifiedContributor: boolean) => {
    const { data } = await axiosInstance.patch<ApiResponse<unknown>>(
      `/users/${userId}/verify-contributor`,
      { isVerifiedContributor }
    );
    return data.data;
  },
};
