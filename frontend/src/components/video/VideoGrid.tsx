import type { Video } from "../../types";
import { VideoCard } from "./VideoCard";
import { EmptyState } from "../common/EmptyState";
import { ErrorCard } from "../common/ErrorCard";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { IconMovie } from "@tabler/icons-react";

interface VideoGridProps {
  videos: Video[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
}

export function VideoGrid({
  videos,
  isLoading,
  error,
  onRetry,
  emptyTitle = "No videos yet",
  emptyDescription,
}: VideoGridProps) {
  if (error) {
    return <ErrorCard message={error} onRetry={onRetry} />;
  }

  if (isLoading && videos.length === 0) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (!isLoading && videos.length === 0) {
    return (
      <EmptyState
        icon={<IconMovie size={36} />}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {videos.map((video) => (
        <VideoCard key={video._id} video={video} />
      ))}
    </div>
  );
}
