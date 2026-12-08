import { axiosInstance } from "@/lib/axios";
import { ApiResponse, Article } from "@/types";

export interface HomepageData {
  breakingNews: Article | null;
  leadStory: Article | null;
  topStories: Article[];
  editorsPicks: Article[];
  photoStories: Article[];
  sectionModules: { id: string; category?: { slug: string; nameEn: string; nameRu: string }; article: Article }[];
  mostRead: { period: string; items: Article[] };
  latestNews: {
    items: Article[];
    meta: { page: number; limit: number; total: number; totalPages: number };
  };
}

export const homepageService = {
  getPublic: async (page = 1, limit = 10) => {
    const { data } = await axiosInstance.get<ApiResponse<HomepageData>>("/homepage", {
      params: { page, limit },
    });
    return data.data;
  },

  setModule: async (payload: {
    moduleType: string;
    categoryId?: string | null;
    articleIds: string[];
  }) => {
    const { data } = await axiosInstance.put<ApiResponse<unknown>>("/homepage/modules", payload);
    return data.data;
  },

  toggleBreaking: async (payload: { isActive: boolean; articleId?: string }) => {
    const { data } = await axiosInstance.post<ApiResponse<unknown>>("/homepage/breaking", payload);
    return data.data;
  },
};
