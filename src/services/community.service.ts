import { axiosInstance } from "@/lib/axios";
import { ApiResponse, Article, CommentItem } from "@/types";

export const communityService = {
  getComments: async (articleId: string, sort: "newest" | "most_liked" = "newest") => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ defaultSort: string; sort: string; items: CommentItem[] }>
    >(`/comments/article/${articleId}`, { params: { sort } });
    return data.data;
  },

  postComment: async (payload: {
    articleId: string;
    parentCommentId?: string | null;
    body: string;
    guestName?: string;
    guestEmail?: string;
  }) => {
    const { data } = await axiosInstance.post<ApiResponse<CommentItem>>("/comments", payload);
    return data.data;
  },

  editComment: async (id: string, body: string) => {
    const { data } = await axiosInstance.patch<ApiResponse<CommentItem>>(`/comments/${id}`, {
      body,
    });
    return data.data;
  },

  deleteComment: async (id: string) => {
    const { data } = await axiosInstance.delete<ApiResponse<null>>(`/comments/${id}`);
    return data;
  },

  moderateComment: async (
    id: string,
    payload: { status: "VISIBLE" | "HIDDEN" | "REMOVED"; moderationNote?: string }
  ) => {
    const { data } = await axiosInstance.patch<ApiResponse<CommentItem>>(
      `/comments/${id}/moderate`,
      payload
    );
    return data.data;
  },

  toggleReaction: async (payload: {
    targetType: "ARTICLE" | "COMMENT";
    targetId: string;
    reactionType?: "LIKE" | "INSIGHTFUL" | "SUPPORT";
  }) => {
    const { data } = await axiosInstance.post<
      ApiResponse<{ action: string; reactionType: string | null; total: number }>
    >("/reactions/toggle", payload);
    return data.data;
  },

  getBookmarks: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ id: string; articleId: string; createdAt: string; article: Article }[]>
    >("/bookmarks");
    return data.data;
  },

  toggleBookmark: async (articleId: string) => {
    const { data } = await axiosInstance.post<ApiResponse<{ bookmarked: boolean }>>(
      "/bookmarks/toggle",
      { articleId }
    );
    return data.data;
  },

  submitReport: async (payload: {
    targetType: "COMMENT" | "ARTICLE" | "USER";
    targetId: string;
    reason: "HARASSMENT" | "HATE" | "SPAM" | "MISINFORMATION" | "PERSONAL_INFO" | "OTHER";
    details?: string;
  }) => {
    const { data } = await axiosInstance.post<ApiResponse<unknown>>("/reports", payload);
    return data.data;
  },

  getReports: async (status?: string) => {
    const { data } = await axiosInstance.get<ApiResponse<any[]>>("/reports", {
      params: status ? { status } : {},
    });
    return data.data;
  },

  resolveReport: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.patch<ApiResponse<unknown>>(
      `/reports/${id}/resolve`,
      payload
    );
    return data.data;
  },

  getNotifications: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ unreadCount: number; items: any[] }>
    >("/notifications");
    return data.data;
  },

  markAllNotificationsRead: async () => {
    const { data } = await axiosInstance.patch<ApiResponse<null>>("/notifications/read-all");
    return data;
  },

  markNotificationRead: async (id: string) => {
    const { data } = await axiosInstance.patch<ApiResponse<null>>(`/notifications/${id}/read`);
    return data;
  },
};
