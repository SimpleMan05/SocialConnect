import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getUserTweets } from "../api/tweets";
import { getChannelProfile } from "../api/auth";
import type { Tweet } from "../types";
import { TweetCard } from "../components/tweet/TweetCard";
import { CommentSheet } from "../components/comment/CommentSheet";
import { ErrorCard } from "../components/common/ErrorCard";
import { EmptyState } from "../components/common/EmptyState";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { getErrorMessage } from "../lib/errors";

export function TweetListPage() {
  const { username } = useParams<{ username: string }>();
  const [channelId, setChannelId] = useState<string | null>(null);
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

    getChannelProfile(username as string)
      .then((channel) => {
        if (cancelled) return null;
        setChannelId(channel._id);
        return getUserTweets(channel._id, { page: 1, limit: 10 });
      })
      .then((result) => {
        if (cancelled || !result) return;
        setTweets(result.tweets);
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
    getUserTweets(channelId, { page: page + 1, limit: 10 })
      .then((result) => {
        setTweets((prev) => [...prev, ...result.tweets]);
        setPage(result.page);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  const sentinelRef = useInfiniteScroll(loadMore, page < totalPages, isLoading);

  return (
    <div className="mx-auto max-w-2xl px-4 py-5">
      <h1 className="mb-4 font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        @{username}'s tweets
      </h1>

      {error && <ErrorCard message={error} />}

      {!error && !isLoading && tweets.length === 0 && (
        <EmptyState title="No tweets yet" />
      )}

      <div className="flex flex-col gap-3">
        {tweets.map((tweet) => (
          <TweetCard key={tweet._id} tweet={tweet} onOpenComments={setOpenCommentsFor} />
        ))}
      </div>

      <div ref={sentinelRef} className="flex justify-center py-4">
        {isLoading && tweets.length > 0 && <LoadingSpinner />}
      </div>

      {openCommentsFor && (
        <CommentSheet
          isOpen={!!openCommentsFor}
          onClose={() => setOpenCommentsFor(null)}
          targetType="tweet"
          targetId={openCommentsFor}
        />
      )}
    </div>
  );
}
