import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { IconTrash } from "@tabler/icons-react";
import { deletePlaylist, getPlaylistById, removeVideoFromPlaylist } from "../api/playlists";
import { useAsync } from "../hooks/useAsync";
import { useAuthStore } from "../store/authStore";
import { VideoGrid } from "../components/video/VideoGrid";
import { ErrorCard } from "../components/common/ErrorCard";
import { FullScreenLoader } from "../components/common/LoadingSpinner";
import { getErrorMessage } from "../lib/errors";
import type { Video } from "../types";

export function PlaylistDetailPage() {
  const { playlistId } = useParams<{ playlistId: string }>();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const {
    data: playlist,
    isLoading,
    error,
    refetch,
  } = useAsync(() => getPlaylistById(playlistId as string), [playlistId]);

  if (isLoading) return <FullScreenLoader />;

  if (error || !playlist) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center p-6">
        <ErrorCard title="Playlist not found" message={error ?? "This playlist doesn't exist."} onRetry={refetch} />
      </div>
    );
  }

  const isOwner = user?._id === playlist.owner;
  const videos = playlist.videos as Video[];

  const handleDeletePlaylist = async () => {
    if (!confirm(`Delete "${playlist.name}"? This can't be undone.`)) return;
    try {
      await deletePlaylist(playlist._id);
      toast.success("Playlist deleted");
      navigate("/profile/me");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRemoveVideo = async (videoId: string) => {
    try {
      await removeVideoFromPlaylist(videoId, playlist._id);
      toast.success("Removed from playlist");
      refetch();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <div className="flex items-start justify-between px-4 py-5">
        <div>
          <h1 className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {playlist.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{playlist.description}</p>
        </div>
        {isOwner && (
          <button
            onClick={handleDeletePlaylist}
            aria-label="Delete playlist"
            className="rounded-full p-2 text-zinc-400 hover:bg-coral-100 hover:text-coral-600 dark:hover:bg-coral-700/20"
          >
            <IconTrash size={18} />
          </button>
        )}
      </div>

      {isOwner && videos.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {videos.map((video) => (
            <div key={video._id} className="relative">
              <button
                onClick={() => handleRemoveVideo(video._id)}
                aria-label="Remove from playlist"
                className="absolute right-1.5 top-1.5 z-10 rounded-full bg-black/60 p-1 text-white"
              >
                <IconTrash size={13} />
              </button>
              <div onClick={(e) => e.stopPropagation()}>
                <Link to={`/watch/${video._id}`}>
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="aspect-[9/16] w-full rounded-xl object-cover"
                  />
                  <p className="mt-1.5 line-clamp-2 text-sm text-zinc-900 dark:text-zinc-50">
                    {video.title}
                  </p>
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <VideoGrid videos={videos} emptyTitle="No videos in this playlist yet" />
      )}
    </div>
  );
}
