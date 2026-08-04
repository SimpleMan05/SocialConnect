import { api } from "./axiosInstance";
import type { ApiResponse, Playlist } from "../types";

export async function createPlaylist(payload: { name: string; description: string }) {
  const { data } = await api.post<ApiResponse<Playlist>>("/playlist", payload);
  return data.data;
}

export async function getUserPlaylists(userId: string) {
  const { data } = await api.get<ApiResponse<Playlist[]>>(`/playlist/user/${userId}`);
  return data.data;
}

export async function getPlaylistById(playlistId: string) {
  const { data } = await api.get<ApiResponse<Playlist>>(`/playlist/${playlistId}`);
  return data.data;
}

export async function updatePlaylist(playlistId: string, payload: { name?: string; description?: string }) {
  const { data } = await api.patch<ApiResponse<Playlist>>(`/playlist/${playlistId}`, payload);
  return data.data;
}

export async function deletePlaylist(playlistId: string) {
  const { data } = await api.delete<ApiResponse<object>>(`/playlist/${playlistId}`);
  return data.data;
}

export async function addVideoToPlaylist(videoId: string, playlistId: string) {
  const { data } = await api.patch<ApiResponse<Playlist>>(`/playlist/add/${videoId}/${playlistId}`);
  return data.data;
}

export async function removeVideoFromPlaylist(videoId: string, playlistId: string) {
  const { data } = await api.patch<ApiResponse<Playlist>>(`/playlist/remove/${videoId}/${playlistId}`);
  return data.data;
}
