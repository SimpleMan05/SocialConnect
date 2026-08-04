import { Link } from "react-router-dom";
import { IconMessageCircle, IconShare3 } from "@tabler/icons-react";
import type { Tweet } from "../../types";
import { toggleTweetLike } from "../../api/likes";
import { LikeButton } from "../common/LikeButton";
import { Avatar } from "../common/Avatar";
import { formatRelativeTime } from "../../lib/utils";

interface TweetCardProps {
  tweet: Tweet;
  onOpenComments: (tweetId: string) => void;
}

export function TweetCard({ tweet, onOpenComments }: TweetCardProps) {
  const owner = typeof tweet.owner === "object" ? tweet.owner : null;

  const handleShare = async () => {
    const url = `${window.location.origin}/tweets/${tweet._id}`;
    if (navigator.share) {
      try {
        await navigator.share({ text: tweet.content, url });
      } catch {
        // cancelled - not an error
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-surface-0 p-4 dark:border-zinc-800 dark:bg-surface-1-dark">
      <div className="mb-1.5 flex items-center gap-2">
        <Avatar src={owner?.avatar} alt={owner?.username ?? "user"} size={30} />
        {owner ? (
          <Link
            to={`/profile/${owner.username}`}
            className="text-sm font-medium text-zinc-900 hover:underline dark:text-zinc-50"
          >
            @{owner.username}
          </Link>
        ) : (
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">@unknown</span>
        )}
        {tweet.category && (
          <span className="rounded-full bg-plum-100 px-2 py-0.5 text-[10px] font-medium text-plum-600 dark:bg-plum-600/20 dark:text-plum-300">
            {tweet.category === "standup" ? "Standup" : "One-liner"}
          </span>
        )}
        <span className="ml-auto text-xs text-zinc-400 dark:text-zinc-500">
          {formatRelativeTime(tweet.createdAt)}
        </span>
      </div>

      <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
        {tweet.content}
      </p>

      <div className="mt-3 flex items-center gap-5">
        <LikeButton
          count={tweet.likesCount}
          onToggle={() => toggleTweetLike(tweet._id)}
          size={18}
        />
        <button
          onClick={() => onOpenComments(tweet._id)}
          className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400"
          aria-label="Comments"
        >
          <IconMessageCircle size={18} />
        </button>
        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400"
          aria-label="Share"
        >
          <IconShare3 size={18} />
        </button>
      </div>
    </div>
  );
}
