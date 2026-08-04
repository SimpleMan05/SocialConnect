import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getAllVideos } from "../api/videos";
import { getChannelProfile } from "../api/auth";
import type { Video } from "../types";
import { VideoGrid } from "../components/video/VideoGrid";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { getErrorMessage } from "../lib/errors";

export function VideoListPage() {
  const { username } = useParams<{ username: string }>();
  const [channelId, setChannelId] = useState<string | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getChannelProfile(username as string)
      .then((channel) => {
        if (cancelled) return null;
        setChannelId(channel._id);
        return getAllVideos({ userId: channel._id, page: 1, limit: 12 });
      })
      .then((result) => {
        if (cancelled || !result) return;
        setVideos(result.videos);
        setPage(1);
        setTotalPages(result.totalPages);
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setIsLoading(false));

    return () => {
      cancelled = true;
    };
  }, [username]);

  const loadMore = () => {
    if (page >= totalPages || isLoading || !channelId) return;
    setIsLoading(true);
    getAllVideos({ userId: channelId, page: page + 1, limit: 12 })
      .then((result) => {
        setVideos((prev) => [...prev, ...result.videos]);
        setPage(result.page);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  const sentinelRef = useInfiniteScroll(loadMore, page < totalPages, isLoading);

  return (
    <div>
      <h1 className="px-4 pt-5 font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        @{username}'s videos
      </h1>
      <VideoGrid videos={videos} isLoading={isLoading && videos.length === 0} error={error} />
      <div ref={sentinelRef} className="flex justify-center py-4">
        {isLoading && videos.length > 0 && <LoadingSpinner />}
      </div>
    </div>
  );
}
