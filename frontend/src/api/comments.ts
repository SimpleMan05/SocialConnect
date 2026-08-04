import { api } from "./axiosInstance";
import type { ApiResponse, Comment } from "../types";

export interface GetCommentsParams {
  page?: number;
  limit?: number;
}

export async function getVideoComments(videoId: string, params: GetCommentsParams = {}) {
  const { data } = await api.get<ApiResponse<Comment[]>>(`/comments/${videoId}`, { params });
  return data.data;
}

export async function getTweetComments(tweetId: string, params: GetCommentsParams = {}) {
  const { data } = await api.get<ApiResponse<Comment[]>>(`/comments/t/${tweetId}`, { params });
  return data.data;
}

export async function addCommentToVideo(videoId: string, content: string) {
  const { data } = await api.post<ApiResponse<Comment>>(`/comments/${videoId}`, { content });
  return data.data;
}

export async function addCommentToTweet(tweetId: string, content: string) {
  const { data } = await api.post<ApiResponse<Comment>>(`/comments/t/${tweetId}`, { content });
  return data.data;
}

export async function updateComment(commentId: string, content: string) {
  const { data } = await api.patch<ApiResponse<Comment>>(`/comments/c/${commentId}`, { content });
  return data.data;
}

export async function deleteComment(commentId: string) {
  const { data } = await api.delete<ApiResponse<object>>(`/comments/c/${commentId}`);
  return data.data;
}
