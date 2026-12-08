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

  listTags: async () => {
    const { data } = await axiosInstance.get<ApiResponse<Tag[]>>("/tags");
    return data.data;
  },

  createTag: async (payload: { nameEn: string; nameRu: string }) => {
    const { data } = await axiosInstance.post<ApiResponse<Tag>>("/tags", payload);
    return data.data;
  },
};
