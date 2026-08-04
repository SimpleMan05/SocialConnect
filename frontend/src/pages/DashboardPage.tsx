import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { IconEye, IconHeart, IconMovie, IconUsers } from "@tabler/icons-react";
import { getChannelStats, getChannelVideos } from "../api/dashboard";
import { deleteVideo, toggleVideoPublishStatus } from "../api/videos";
import { useAsync } from "../hooks/useAsync";
import { ErrorCard } from "../components/common/ErrorCard";
import { FullScreenLoader } from "../components/common/LoadingSpinner";
import { EmptyState } from "../components/common/EmptyState";
import { formatCount } from "../lib/utils";
import { getErrorMessage } from "../lib/errors";
import type { Video } from "../types";

const statCards = [
  { key: "totalVideos" as const, label: "Videos", icon: IconMovie },
  { key: "totalViews" as const, label: "Views", icon: IconEye },
  { key: "totalVideoLikes" as const, label: "Likes", icon: IconHeart },
  { key: "totalSubscribers" as const, label: "Followers", icon: IconUsers },
];

export function DashboardPage() {
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } =
    useAsync(() => getChannelStats(), []);

  const {
    data: initialVideos,
    isLoading: videosLoading,
    error: videosError,
    refetch: refetchVideos,
  } = useAsync(() => getChannelVideos(), []);

  const [videos, setVideos] = useState<Video[] | null>(null);
  const displayVideos = videos ?? initialVideos ?? [];

  const handleTogglePublish = async (videoId: string) => {
    try {
      const updated = await toggleVideoPublishStatus(videoId);
      setVideos((prev) =>
        (prev ?? initialVideos ?? []).map((v) => (v._id === videoId ? updated : v))
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDelete = async (videoId: string) => {
    if (!confirm("Delete this video? This can't be undone.")) return;
    try {
      await deleteVideo(videoId);
      setVideos((prev) => (prev ?? initialVideos ?? []).filter((v) => v._id !== videoId));
      toast.success("Video deleted");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="px-4 py-6">
      <h1 className="mb-5 font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Dashboard
      </h1>

      {statsError ? (
        <ErrorCard message={statsError} onRetry={refetchStats} />
      ) : statsLoading ? (
        <FullScreenLoader />
      ) : (
        stats && (
          <div className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {statCards.map(({ key, label, icon: Icon }) => (
              <div
                key={key}
                className="rounded-2xl border border-zinc-200 bg-surface-0 p-4 dark:border-zinc-800 dark:bg-surface-1-dark"
              >
                <Icon size={18} className="mb-2 text-coral-500" />
                <p className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {formatCount(stats[key])}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">{label}</p>
              </div>
            ))}
          </div>
        )
      )}

      <h2 className="mb-3 font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
        Manage your videos
      </h2>

      {videosError ? (
        <ErrorCard message={videosError} onRetry={refetchVideos} />
      ) : videosLoading ? (
        <FullScreenLoader />
      ) : displayVideos.length === 0 ? (
        <EmptyState
          icon={<IconMovie size={32} />}
          title="No videos yet"
          description="Everything you post will show up here for managing."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {displayVideos.map((video) => (
            <li
              key={video._id}
              className="flex items-center gap-3 rounded-xl border border-zinc-200 p-2.5 dark:border-zinc-800"
            >
              <Link to={`/watch/${video._id}`} className="shrink-0">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="h-16 w-11 rounded-lg object-cover"
                />
              </Link>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  {video.title}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {formatCount(video.views)} views &middot; {formatCount(video.likesCount)} likes
                </p>
              </div>
              <button
                onClick={() => handleTogglePublish(video._id)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  video.isPublished
                    ? "bg-surface-2 text-zinc-600 dark:bg-surface-2-dark dark:text-zinc-300"
                    : "bg-coral-100 text-coral-600 dark:bg-coral-700/20 dark:text-coral-300"
                }`}
              >
                {video.isPublished ? "Published" : "Hidden"}
              </button>
              <button
                onClick={() => handleDelete(video._id)}
                className="text-xs font-medium text-coral-500"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
