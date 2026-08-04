import { api } from "./axiosInstance";
import type { ApiResponse, Subscription, SubscriptionToggleResult } from "../types";

// who is subscribed to this channel
export async function getChannelSubscribers(channelId: string) {
  const { data } = await api.get<ApiResponse<Subscription[]>>(`/subscriptions/c/${channelId}`);
  return data.data;
}

// which channels this user is subscribed to
export async function getSubscribedChannels(subscriberId: string) {
  const { data } = await api.get<ApiResponse<Subscription[]>>(`/subscriptions/u/${subscriberId}`);
  return data.data;
}

export async function toggleSubscription(channelId: string) {
  const { data } = await api.post<ApiResponse<SubscriptionToggleResult>>(`/subscriptions/c/${channelId}`);
  return data.data;
}
