import { api } from "./axiosInstance";
import type { ApiResponse, LikeToggleResult, Tweet, Video } from "../types";

export async function toggleVideoLike(videoId: string) {
  const { data } = await api.post<ApiResponse<LikeToggleResult>>(`/likes/toggle/v/${videoId}`);
  return data.data;
}

export async function toggleCommentLike(commentId: string) {
  const { data } = await api.post<ApiResponse<LikeToggleResult>>(`/likes/toggle/c/${commentId}`);
  return data.data;
}

export async function toggleTweetLike(tweetId: string) {
  const { data } = await api.post<ApiResponse<LikeToggleResult>>(`/likes/toggle/t/${tweetId}`);
  return data.data;
}

export async function getLikedVideos() {
  const { data } = await api.get<ApiResponse<Video[]>>("/likes/videos");
  return data.data;
}

export async function getLikedTweets() {
  const { data } = await api.get<ApiResponse<Tweet[]>>("/likes/tweets");
  return data.data;
}
