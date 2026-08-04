import { useState } from "react";
import { useParams } from "react-router-dom";
import { getVideoById } from "../api/videos";
import { useAsync } from "../hooks/useAsync";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { ReelPlayer } from "../components/video/ReelPlayer";
import { CommentSheet } from "../components/comment/CommentSheet";
import { CommentPanel } from "../components/comment/CommentPanel";
import { ErrorCard } from "../components/common/ErrorCard";
import { FullScreenLoader } from "../components/common/LoadingSpinner";

export function WatchPage() {
  const { videoId } = useParams<{ videoId: string }>();
  const isDesktop = useIsDesktop();
  const [commentsOpen, setCommentsOpen] = useState(false);

  const { data: video, isLoading, error, refetch } = useAsync(
    () => getVideoById(videoId as string),
    [videoId]
  );

  if (isLoading) return <FullScreenLoader />;

  if (error || !video) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center p-6">
        <ErrorCard title="Video not found" message={error ?? "This video isn't available."} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] justify-center md:h-screen md:py-6">
      <div className="h-full w-full max-w-md overflow-hidden md:rounded-2xl">
        <ReelPlayer
          video={video}
          isActive
          variant={isDesktop ? "desktop" : "mobile"}
          onOpenComments={() => setCommentsOpen(true)}
        />
      </div>

      {isDesktop && <CommentPanel targetType="video" targetId={video._id} />}

      {!isDesktop && (
        <CommentSheet
          isOpen={commentsOpen}
          onClose={() => setCommentsOpen(false)}
          targetType="video"
          targetId={video._id}
        />
      )}
    </div>
  );
}
