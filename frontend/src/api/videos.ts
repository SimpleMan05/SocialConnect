import { api } from "./axiosInstance";
import type { ApiResponse, ContentCategory, PaginatedVideos, Video } from "../types";

export interface GetVideosParams {
  page?: number;
  limit?: number;
  query?: string;
  category?: ContentCategory;
  sortBy?: "createdAt" | "likesCount" | "views";
  sortType?: "asc" | "desc";
  userId?: string;
}

export async function getAllVideos(params: GetVideosParams = {}) {
  const { data } = await api.get<ApiResponse<PaginatedVideos>>("/videos", { params });
  return data.data;
}

export async function getVideoById(videoId: string) {
  const { data } = await api.get<ApiResponse<Video>>(`/videos/${videoId}`);
  return data.data;
}

export interface PublishVideoPayload {
  title: string;
  description: string;
  category?: ContentCategory;
  videoFile: File;
  thumbnail: File;
}

export async function publishVideo(payload: PublishVideoPayload) {
  const form = new FormData();
  form.append("title", payload.title);
  form.append("description", payload.description);
  if (payload.category) form.append("category", payload.category);
  form.append("videoFile", payload.videoFile);
  form.append("thumbnail", payload.thumbnail);

  const { data } = await api.post<ApiResponse<Video>>("/videos", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateVideo(
  videoId: string,
  payload: { title?: string; description?: string; category?: ContentCategory; thumbnail?: File }
) {
  const form = new FormData();
  if (payload.title) form.append("title", payload.title);
  if (payload.description) form.append("description", payload.description);
  if (payload.category) form.append("category", payload.category);
  if (payload.thumbnail) form.append("thumbnail", payload.thumbnail);

  const { data } = await api.patch<ApiResponse<Video>>(`/videos/${videoId}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function deleteVideo(videoId: string) {
  const { data } = await api.delete<ApiResponse<object>>(`/videos/${videoId}`);
  return data.data;
}

export async function toggleVideoPublishStatus(videoId: string) {
  const { data } = await api.patch<ApiResponse<Video>>(`/videos/toggle/publish/${videoId}`);
  return data.data;
}
