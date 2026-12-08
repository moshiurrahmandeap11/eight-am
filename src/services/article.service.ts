import { axiosInstance } from "@/lib/axios";
import { ApiResponse, Article } from "@/types";

export const articleService = {
  searchPublic: async (params: Record<string, string | number | undefined>) => {
    const { data } = await axiosInstance.get<ApiResponse<Article[]>>("/articles/public", {
      params,
    });
    return data;
  },

  getPublicBySlug: async (slug: string) => {
    const { data } = await axiosInstance.get<
      ApiResponse<{
        article?: Article;
        visibleCommentCount?: number;
        reactionCount?: number;
        viewerState?: { liked: boolean; bookmarked: boolean };
        relatedStories?: Article[];
        moreFromEightAm?: Article[];
        redirectToSlug?: string;
      }>
    >(`/articles/public/${slug}`);
    return data.data;
  },

  getAuthorPortfolio: async (userId: string) => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ author: Article["primaryAuthor"]; articles: Article[] }>
    >(`/articles/author/${userId}`);
    return data.data;
  },

  getMyArticles: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ articles: Article[]; statusCounts: { status: string; _count: { status: number } }[] }>
    >("/articles/my-articles");
    return data.data;
  },

  translateContent: async (payload: {
    fromLocale: "EN" | "RU";
    toLocale: "EN" | "RU";
    headline: string;
    standfirst: string;
    bodyHtml: string;
    sourcesNotes?: string | null;
  }) => {
    const { data } = await axiosInstance.post<
      ApiResponse<{
        locale: "EN" | "RU";
        headline: string;
        standfirst: string;
        bodyHtml: string;
        sourcesNotes: string | null;
      }>
    >("/articles/translate", payload);
    return data.data;
  },

  createDraft: async (payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>("/articles", payload);
    return data.data;
  },

  updateArticle: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.patch<ApiResponse<Article>>(`/articles/${id}`, payload);
    return data.data;
  },

  submitArticle: async (id: string) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/submit`);
    return data.data;
  },

  deleteArticle: async (id: string) => {
    const { data } = await axiosInstance.delete<ApiResponse<{ deleted: boolean }>>(
      `/articles/${id}`
    );
    return data.data;
  },

  getQueue: async (params?: Record<string, string | number | undefined>) => {
    const { data } = await axiosInstance.get<ApiResponse<Article[]>>("/articles/queue", {
      params,
    });
    return data;
  },

  getPreview: async (id: string) => {
    const { data } = await axiosInstance.get<ApiResponse<Article>>(`/articles/${id}/preview`);
    return data.data;
  },

  reviewArticle: async (
    id: string,
    payload: { decision: "IN_REVIEW" | "REVISION_REQUESTED" | "REJECTED"; feedbackNote?: string }
  ) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(
      `/articles/${id}/review`,
      payload
    );
    return data.data;
  },

  approveArticle: async (id: string) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/approve`);
    return data.data;
  },

  publishArticle: async (id: string) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/publish`);
    return data.data;
  },

  scheduleArticle: async (
    id: string,
    payload: { scheduledAt: string; scheduledUnpublishAt?: string | null }
  ) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(
      `/articles/${id}/schedule`,
      payload
    );
    return data.data;
  },

  unpublishArticle: async (id: string) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/unpublish`);
    return data.data;
  },

  archiveArticle: async (id: string) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/archive`);
    return data.data;
  },

  publishCorrection: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.post<ApiResponse<unknown>>(
      `/articles/${id}/correction`,
      payload
    );
    return data.data;
  },

  listEditorialStaff: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ id: string; displayName: string; email: string; userRoles: { role: { name: string } }[] }[]>
    >("/articles/editors");
    return data.data;
  },

  listContributors: async () => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ id: string; displayName: string; isVerifiedContributor: boolean }[]>
    >("/articles/contributors");
    return data.data;
  },

  assignEditor: async (id: string, assignedEditorId: string | null) => {
    const { data } = await axiosInstance.post<ApiResponse<Article>>(`/articles/${id}/assign`, {
      assignedEditorId,
    });
    return data.data;
  },

  getInternalNotes: async (id: string) => {
    const { data } = await axiosInstance.get<
      ApiResponse<{ id: string; note: string; createdAt: string; author: { id: string; displayName: string } }[]>
    >(`/articles/${id}/internal-notes`);
    return data.data;
  },

  addInternalNote: async (id: string, note: string) => {
    const { data } = await axiosInstance.post<ApiResponse<unknown>>(
      `/articles/${id}/internal-notes`,
      { note }
    );
    return data.data;
  },

  getVersions: async (id: string) => {
    const { data } = await axiosInstance.get<
      ApiResponse<
        {
          id: string;
          versionNumber: number;
          locale: "EN" | "RU";
          headline: string;
          changeNote?: string | null;
          isMaterialCorrection: boolean;
          publicCorrectionNote?: string | null;
          createdAt: string;
          editor?: { id: string; displayName: string } | null;
        }[]
      >
    >(`/articles/${id}/versions`);
    return data.data;
  },
};
