import { axiosInstance } from "@/lib/axios";
import { ApiResponse, Article, Category, Tag } from "@/types";

export const categoryService = {
  listPublic: async (includeEmpty = false) => {
    const { data } = await axiosInstance.get<ApiResponse<Category[]>>("/categories", {
      params: { includeEmpty },
    });
    return data.data;
  },

  listAdmin: async () => {
    const { data } = await axiosInstance.get<ApiResponse<Category[]>>("/categories/admin/all");
    return data.data;
  },

  getBySlug: async (slug: string, page = 1) => {
    const { data } = await axiosInstance.get<
      ApiResponse<{
        category: Category;
        featured: Article | null;
        articles: Article[];
        meta: { page: number; limit: number; total: number; totalPages: number };
      }>
    >(`/categories/${slug}`, { params: { page } });
    return data.data;
  },

  create: async (payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.post<ApiResponse<Category>>("/categories", payload);
    return data.data;
  },

  update: async (id: string, payload: Record<string, unknown>) => {
    const { data } = await axiosInstance.patch<ApiResponse<Category>>(`/categories/${id}`, payload);
    return data.data;
  },

  deactivate: async (id: string) => {
    const { data } = await axiosInstance.delete<ApiResponse<Category>>(`/categories/${id}`);
    return data.data;
  },

  reorder: async (items: { id: string; displayOrder: number }[]) => {
    const { data } = await axiosInstance.patch<ApiResponse<Category[]>>("/categories/reorder", {
      items,
    });
    return data.data;
  },

  listTags: async (activeOnly = false) => {
    const { data } = await axiosInstance.get<ApiResponse<Tag[]>>("/tags", {
      params: { ...(activeOnly ? { activeOnly: true } : {}) },
    });
    return data.data;
  },

  createTag: async (payload: { nameEn: string; nameRu: string; slug?: string }) => {
    const { data } = await axiosInstance.post<ApiResponse<Tag>>("/tags", payload);
    return data.data;
  },

  updateTag: async (
    id: string,
    payload: { nameEn?: string; nameRu?: string; isActive?: boolean }
  ) => {
    const { data } = await axiosInstance.patch<ApiResponse<Tag>>(`/tags/${id}`, payload);
    return data.data;
  },

  deleteTag: async (id: string) => {
    const { data } = await axiosInstance.delete<ApiResponse<null>>(`/tags/${id}`);
    return data;
  },
};
