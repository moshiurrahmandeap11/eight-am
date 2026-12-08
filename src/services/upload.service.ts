import { axiosInstance } from "@/lib/axios";
import { ApiResponse, MediaItem } from "@/types";

export const uploadService = {
  uploadAvatar: async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const { data } = await axiosInstance.post<ApiResponse<{ url: string }>>(
      "/upload/avatar",
      fd,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data.data;
  },

  uploadImage: async (formData: FormData) => {
    const { data } = await axiosInstance.post<ApiResponse<MediaItem>>(
      "/upload/image",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    return data.data;
  },

  listMedia: async (page = 1, limit = 20) => {
    const { data } = await axiosInstance.get<ApiResponse<MediaItem[]>>("/upload/media", {
      params: { page, limit },
    });
    return data;
  },

  deleteMedia: async (id: string) => {
    const { data } = await axiosInstance.delete<ApiResponse<unknown>>(`/upload/media/${id}`);
    return data;
  },
};
