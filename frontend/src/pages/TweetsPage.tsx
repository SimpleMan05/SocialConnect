import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllTweets } from "../api/tweets";
import type { Tweet } from "../types";
import { ComposeBox } from "../components/tweet/ComposeBox";
import { TweetCard } from "../components/tweet/TweetCard";
import { CommentSheet } from "../components/comment/CommentSheet";
import { CommentPanel } from "../components/comment/CommentPanel";
import { ErrorCard } from "../components/common/ErrorCard";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { useSwipeNavigation } from "../hooks/useSwipeNavigation";
import { useKeyboardNav } from "../hooks/useKeyboardNav";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { useIsDesktop } from "../hooks/useMediaQuery";
import { getErrorMessage } from "../lib/errors";
import { cn } from "../lib/utils";

type SortMode = "createdAt" | "likes";

export function TweetsPage() {
  const navigate = useNavigate();
  const isDesktop = useIsDesktop();

  const [sortBy, setSortBy] = useState<SortMode>("createdAt");
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    getAllTweets({ page: 1, limit: 10, sortBy })
      .then((result) => {
        if (cancelled) return;
        setTweets(result.tweets);
        setPage(1);
        setTotalPages(result.totalPages);
      })
      .catch((err) => !cancelled && setError(getErrorMessage(err)))
      .finally(() => !cancelled && setIsLoading(false));

    return () => {
      cancelled = true;
    };
  }, [sortBy]);

  const loadMore = () => {
    if (page >= totalPages || isLoading) return;
    setIsLoading(true);
    getAllTweets({ page: page + 1, limit: 10, sortBy })
      .then((result) => {
        setTweets((prev) => [...prev, ...result.tweets]);
        setPage(result.page);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  const sentinelRef = useInfiniteScroll(loadMore, page < totalPages, isLoading);

  const swipeHandlers = useSwipeNavigation({ onSwipeLeft: () => navigate("/") });
  useKeyboardNav({ enabled: isDesktop, onLeft: () => navigate("/") });

  const activeTweetId = openCommentsFor;

  return (
    <div className="flex md:h-screen">
      <div
        {...swipeHandlers}
        className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-4 md:overflow-y-auto md:py-6"
      >
        <div className="flex items-center justify-between">
          <h1 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Tweets
          </h1>
          <div className="flex gap-1 rounded-full bg-surface-2 p-1 dark:bg-surface-2-dark">
            {(["createdAt", "likes"] as SortMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setSortBy(mode)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-medium transition-colors",
                  sortBy === mode
                    ? "bg-coral-500 text-white"
                    : "text-zinc-500 dark:text-zinc-400"
                )}
              >
                {mode === "createdAt" ? "Latest" : "Top"}
              </button>
            ))}
          </div>
        </div>

        <ComposeBox onPosted={(tweet) => setTweets((prev) => [tweet, ...prev])} />

        {error && <ErrorCard message={error} onRetry={() => setSortBy((s) => s)} />}

        {!error && !isLoading && tweets.length === 0 && (
          <EmptyState title="No jokes yet" description="Be the first to post a one-liner." />
        )}

        {!error &&
          tweets.map((tweet) => (
            <TweetCard key={tweet._id} tweet={tweet} onOpenComments={setOpenCommentsFor} />
          ))}

        {!error && (
          <div ref={sentinelRef} className="flex justify-center py-4">
            {isLoading && tweets.length > 0 && <LoadingSpinner />}
          </div>
        )}
      </div>

      {isDesktop && activeTweetId && (
        <CommentPanel targetType="tweet" targetId={activeTweetId} />
      )}

      {!isDesktop && activeTweetId && (
        <CommentSheet
          isOpen={!!activeTweetId}
          onClose={() => setOpenCommentsFor(null)}
          targetType="tweet"
          targetId={activeTweetId}
        />
      )}
    </div>
  );
}
