// These interfaces are written to match the ApiResponse payloads returned by
// the KomedyClub Express backend exactly, field for field, so there's never
// drift between what a controller sends and what the frontend expects.

export type ContentCategory = "standup" | "one-liner";

export interface ApiResponse<T> {
  statusCode: number;
  data: T;
  message: string;
  success: boolean;
}

export interface User {
  _id: string;
  fullname?: string;
  fullName?: string; // register payload uses fullName; some responses use fullname
  username: string;
  email: string;
  avatar: string;
  coverImage?: string;
  watchHistory?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ChannelProfile {
  _id: string;
  fullname: string;
  username: string;
  avatar: string;
  coverImage: string;
  email: string;
  subscribersCount: number;
  channelsSubscribedTocount: number;
  isSubscribed: boolean;
}

export interface VideoOwner {
  _id: string;
  fullname: string;
  username: string;
  avatar: string;
}

export interface Video {
  _id: string;
  videoFile: string;
  thumbnail: string;
  title: string;
  description: string;
  category?: ContentCategory;
  views: number;
  likesCount: number;
  duration: number;
  isPublished: boolean;
  owner: VideoOwner | string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedVideos {
  videos: Video[];
  totalVideos: number;
  page: number;
  totalPages: number;
}

export interface Tweet {
  _id: string;
  content: string;
  category?: ContentCategory;
  likesCount: number;
  owner: VideoOwner | string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedTweets {
  tweets: Tweet[];
  totalTweets: number;
  page: number;
  totalPages: number;
}

export interface Comment {
  _id: string;
  content: string;
  video?: string;
  tweet?: string;
  owner: VideoOwner | string;
  createdAt: string;
  updatedAt: string;
}

export interface Playlist {
  _id: string;
  name: string;
  description: string;
  videos: Video[] | string[];
  owner: string;
  createdAt: string;
  updatedAt: string;
}

export interface Subscription {
  _id: string;
  subscriber: VideoOwner | string;
  channel: VideoOwner | string;
  createdAt: string;
}

export interface ChannelStats {
  totalVideos: number;
  totalViews: number;
  totalVideoLikes: number;
  totalSubscribers: number;
}

export interface LikeToggleResult {
  liked: boolean;
}

export interface SubscriptionToggleResult {
  subscribed: boolean;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
