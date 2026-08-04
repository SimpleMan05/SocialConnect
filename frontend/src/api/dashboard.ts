import { api } from "./axiosInstance";
import type { ApiResponse, ChannelStats, Video } from "../types";

export async function getChannelStats() {
  const { data } = await api.get<ApiResponse<ChannelStats>>("/dashboard/stats");
  return data.data;
}

export async function getChannelVideos() {
  const { data } = await api.get<ApiResponse<Video[]>>("/dashboard/videos");
  return data.data;
}
