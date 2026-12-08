import { axiosInstance } from "@/lib/axios";
import { ApiResponse, AuthUser } from "@/types";

export const authService = {
  register: async (payload: {
    email: string;
    password: string;
    displayName: string;
    preferredLocale: "EN" | "RU";
  }) => {
    const { data } = await axiosInstance.post<ApiResponse<AuthUser>>("/auth/register", payload);
    return data;
  },

  verifyEmail: async (token: string) => {
    const { data } = await axiosInstance.get<ApiResponse<{ verified: boolean }>>(
      `/auth/verify-email?token=${encodeURIComponent(token)}`
    );
    return data;
  },

  login: async (payload: { email: string; password: string }) => {
    const { data } = await axiosInstance.post<
      ApiResponse<{ mfaRequired: boolean; user?: AuthUser }>
    >("/auth/login", payload);
    return data;
  },

  verifyLoginMfa: async (code: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ user: AuthUser }>>(
      "/auth/mfa/verify-login",
      { code }
    );
    return data;
  },

  logout: async () => {
    const { data } = await axiosInstance.post<ApiResponse<null>>("/auth/logout");
    return data;
  },

  getMe: async () => {
    const { data } = await axiosInstance.get<ApiResponse<AuthUser>>("/auth/me");
    return data.data;
  },

  updateMe: async (payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.patch<ApiResponse<AuthUser>>("/auth/me", payload);
    return data.data;
  },

  forgotPassword: async (email: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ sent: boolean }>>(
      "/auth/forgot-password",
      { email }
    );
    return data;
  },

  verifyResetToken: async (token: string) => {
    const { data } = await axiosInstance.get<ApiResponse<{ valid: boolean }>>(
      `/auth/verify-reset-token?token=${encodeURIComponent(token)}`
    );
    return data;
  },

  resetPassword: async (payload: { token: string; newPassword: string }) => {
    const { data } = await axiosInstance.post<ApiResponse<{ reset: boolean }>>(
      "/auth/reset-password",
      payload
    );
    return data;
  },

  changePassword: async (payload: { currentPassword: string; newPassword: string }) => {
    const { data } = await axiosInstance.post<ApiResponse<{ changed: boolean }>>(
      "/auth/change-password",
      payload
    );
    return data;
  },

  setupMfa: async () => {
    const { data } = await axiosInstance.post<
      ApiResponse<{ qrCodeDataUrl: string; secret: string }>
    >("/auth/mfa/setup");
    return data.data;
  },

  enableMfa: async (code: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ mfaEnabled: boolean }>>(
      "/auth/mfa/enable",
      { code }
    );
    return data.data;
  },

  disableMfa: async (code: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ mfaEnabled: boolean }>>(
      "/auth/mfa/disable",
      { code }
    );
    return data.data;
  },

  getSessions: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<
        {
          id: string;
          userAgent?: string | null;
          ipAddress?: string | null;
          mfaVerified: boolean;
          createdAt: string;
          expiresAt: string;
        }[]
      >
    >("/auth/sessions");
    return data.data;
  },

  revokeSession: async (sessionId: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ revoked: boolean }>>(
      "/auth/sessions/revoke",
      { sessionId }
    );
    return data.data;
  },

  closeAccount: async () => {
    const { data } = await axiosInstance.post<ApiResponse<{ closed: boolean }>>(
      "/auth/close-account"
    );
    return data.data;
  },
};
