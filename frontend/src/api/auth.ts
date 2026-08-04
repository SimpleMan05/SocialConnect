import { api } from "./axiosInstance";
import type { ApiResponse, ChannelProfile, LoginResponse, User, Video } from "../types";

export interface RegisterPayload {
  fullName: string;
  email: string;
  username: string;
  password: string;
  avatar: File;
  coverImage?: File;
}

export async function registerUser(payload: RegisterPayload) {
  const form = new FormData();
  form.append("fullName", payload.fullName);
  form.append("email", payload.email);
  form.append("username", payload.username);
  form.append("password", payload.password);
  form.append("avatar", payload.avatar);
  if (payload.coverImage) form.append("coverImage", payload.coverImage);

  const { data } = await api.post<ApiResponse<User>>("/users/register", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export interface LoginPayload {
  username: string;
  email: string;
  password: string;
}

export async function loginUser(payload: LoginPayload) {
  const { data } = await api.post<ApiResponse<LoginResponse>>("/users/login", payload);
  return data.data;
}

export async function logoutUser() {
  const { data } = await api.post<ApiResponse<object>>("/users/logout");
  return data.data;
}

export async function getCurrentUser() {
  const { data } = await api.get<ApiResponse<User>>("/users/current-user");
  return data.data;
}

export async function updateAccountDetails(payload: { fullname: string; email: string }) {
  const { data } = await api.patch<ApiResponse<User>>("/users/update-account", payload);
  return data.data;
}

export async function updateAvatar(file: File) {
  const form = new FormData();
  form.append("avatar", file);
  const { data } = await api.patch<ApiResponse<User>>("/users/update-avatar", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function updateCoverImage(file: File) {
  const form = new FormData();
  form.append("coverImage", file);
  const { data } = await api.patch<ApiResponse<User>>("/users/update-coverImage", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data.data;
}

export async function changeCurrentPassword(payload: { oldPassword: string; newPassword: string }) {
  const { data } = await api.post<ApiResponse<object>>("/users/change-password", payload);
  return data.data;
}

export async function getChannelProfile(username: string) {
  const { data } = await api.get<ApiResponse<ChannelProfile>>(`/users/c/${username}`);
  return data.data;
}

export async function getWatchHistory() {
  const { data } = await api.get<ApiResponse<Video[]>>("/users/history");
  return data.data;
}
