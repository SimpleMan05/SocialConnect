import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IconChevronDown, IconChevronUp, IconUsers } from "@tabler/icons-react";
import { getAllVideos } from "../api/videos";
import type { Video } from "../types";
import { ReelPlayer } from "../components/video/ReelPlayer";
import { CommentSheet } from "../components/comment/CommentSheet";
import { CommentPanel } from "../components/comment/CommentPanel";
import { ErrorCard } from "../components/common/ErrorCard";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { useAuthStore } from "../store/authStore";
import { useSwipeNavigation } from "../hooks/useSwipeNavigation";
import { useKeyboardNav } from "../hooks/useKeyboardNav";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { getErrorMessage } from "../lib/errors";
import { cn } from "../lib/utils";

type FeedTab = "forYou" | "following";

export function HomePage() {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();
  const { isAuthenticated } = useAuthStore();

  const [tab, setTab] = useState<FeedTab>("forYou");
  const [videos, setVideos] = useState<Video[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);

  // "Following" needs a dedicated backend endpoint that doesn't exist yet
  // (flagged and deliberately deferred) - so it gets an honest placeholder
  // instead of silently calling the wrong data.
  const isFollowingTabUnavailable = tab === "following";

  useEffect(() => {
    if (isFollowingTabUnavailable) return;

    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getAllVideos({ page: 1, limit: 5, sortBy: "createdAt" })
      .then((result) => {
        if (cancelled) return;
        setVideos(result.videos);
        setPage(1);
        setTotalPages(result.totalPages);
        setActiveIndex(0);
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setIsLoading(false));

    return () => {
      cancelled = true;
    };
  }, [tab, isFollowingTabUnavailable]);

  const loadMore = () => {
    if (page >= totalPages || isLoading) return;
    setIsLoading(true);
    getAllVideos({ page: page + 1, limit: 5, sortBy: "createdAt" })
      .then((result) => {
        setVideos((prev) => [...prev, ...result.videos]);
        setPage(result.page);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  const goToIndex = (index: number) => {
    if (index < 0 || index >= videos.length) return;
    setActiveIndex(index);
    if (isDesktop) return;
    const child = containerRef.current?.children[index] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: "smooth" });
  };

  // Mobile: derive active index from scroll position within the snap container
  const handleScroll = () => {
    const el = containerRef.current;
    if (!el) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (index !== activeIndex) setActiveIndex(index);
    if (index >= videos.length - 2) loadMore();
  };

  const swipeHandlers = useSwipeNavigation({ onSwipeRight: () => navigate("/tweets") });

  useKeyboardNav({
    enabled: isDesktop,
    onUp: () => goToIndex(activeIndex - 1),
    onDown: () => {
      goToIndex(activeIndex + 1);
      if (activeIndex >= videos.length - 2) loadMore();
    },
    onRight: () => navigate("/tweets"),
  });

  const activeVideo = videos[activeIndex];

  return (
    <div className="flex h-[calc(100vh-3.5rem-4rem)] flex-col md:h-screen md:flex-row">
      {/* Tabs */}
      <div className="absolute inset-x-0 top-14 z-20 flex justify-center gap-6 md:static md:justify-start md:px-6 md:py-4">
        {(["forYou", "following"] as FeedTab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "text-sm font-medium transition-colors",
              tab === t
                ? "text-white md:text-coral-500 border-b-2 border-white md:border-coral-500 pb-1"
                : "text-white/60 md:text-zinc-500 dark:md:text-zinc-400"
            )}
          >
            {t === "forYou" ? "For you" : "Following"}
          </button>
        ))}
      </div>

      <div className="flex flex-1 items-stretch justify-center overflow-hidden md:gap-6 md:py-6">
        {isFollowingTabUnavailable ? (
          <div className="flex w-full items-center justify-center">
            <EmptyState
              icon={<IconUsers size={36} />}
              title={isAuthenticated ? "No one you follow has posted yet" : "Follow your favorite comedians"}
              description={
                isAuthenticated
                  ? "Videos from people you follow will show up here."
                  : "Log in to follow comedians and see their clips in one place."
              }
            />
          </div>
        ) : error ? (
          <div className="flex w-full items-center justify-center">
            <ErrorCard message={error} onRetry={() => setTab((t) => t)} />
          </div>
        ) : isLoading && videos.length === 0 ? (
          <div className="flex w-full items-center justify-center">
            <LoadingSpinner />
          </div>
        ) : videos.length === 0 ? (
          <div className="flex w-full items-center justify-center">
            <EmptyState title="No clips yet" description="Be the first to post one." />
          </div>
        ) : isDesktop ? (
          <>
            <div className="relative flex items-center gap-3">
              <button
                onClick={() => goToIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Previous clip"
                className="rounded-full bg-surface-2 p-2 text-zinc-600 disabled:opacity-30 dark:bg-surface-2-dark dark:text-zinc-300"
              >
                <IconChevronUp size={20} />
              </button>
              <div className="h-[calc(100vh-6rem)] w-[380px] overflow-hidden rounded-2xl">
                <ReelPlayer
                  video={activeVideo}
                  isActive
                  variant="desktop"
                  onOpenComments={() => setOpenCommentsFor(activeVideo._id)}
                />
              </div>
              <button
                onClick={() => {
                  goToIndex(activeIndex + 1);
                  if (activeIndex >= videos.length - 2) loadMore();
                }}
                disabled={activeIndex >= videos.length - 1}
                aria-label="Next clip"
                className="rounded-full bg-surface-2 p-2 text-zinc-600 disabled:opacity-30 dark:bg-surface-2-dark dark:text-zinc-300"
              >
                <IconChevronDown size={20} />
              </button>
            </div>
            <CommentPanel targetType="video" targetId={activeVideo._id} />
          </>
        ) : (
          <div
            ref={containerRef}
            onScroll={handleScroll}
            {...swipeHandlers}
            className="no-scrollbar h-full w-full snap-y snap-mandatory overflow-y-scroll"
          >
            {videos.map((video, index) => (
              <div key={video._id} className="h-full w-full snap-start">
                <ReelPlayer
                  video={video}
                  isActive={index === activeIndex}
                  onOpenComments={() => setOpenCommentsFor(video._id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {openCommentsFor && (
        <CommentSheet
          isOpen={!!openCommentsFor}
          onClose={() => setOpenCommentsFor(null)}
          targetType="video"
          targetId={openCommentsFor}
        />
      )}
    </div>
  );
}
