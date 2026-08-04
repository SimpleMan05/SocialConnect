import { api } from "./axiosInstance";
import type { ApiResponse, ContentCategory, PaginatedTweets, Tweet } from "../types";

export interface GetAllTweetsParams {
  page?: number;
  limit?: number;
  category?: ContentCategory;
  sortBy?: "createdAt" | "likes";
}

export async function getAllTweets(params: GetAllTweetsParams = {}) {
  const { data } = await api.get<ApiResponse<PaginatedTweets>>("/tweets", { params });
  return data.data;
}

export interface GetUserTweetsParams {
  page?: number;
  limit?: number;
}

export async function getUserTweets(userId: string, params: GetUserTweetsParams = {}) {
  const { data } = await api.get<ApiResponse<PaginatedTweets>>(`/tweets/user/${userId}`, { params });
  return data.data;
}

export async function createTweet(payload: { content: string; category?: ContentCategory }) {
  const { data } = await api.post<ApiResponse<Tweet>>("/tweets", payload);
  return data.data;
}

export async function updateTweet(tweetId: string, content: string) {
  const { data } = await api.patch<ApiResponse<Tweet>>(`/tweets/${tweetId}`, { content });
  return data.data;
}

export async function deleteTweet(tweetId: string) {
  const { data } = await api.delete<ApiResponse<object>>(`/tweets/${tweetId}`);
  return data.data;
}
