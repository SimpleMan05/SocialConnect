import { useState } from "react";
import { toast } from "sonner";
import { createTweet } from "../../api/tweets";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { getErrorMessage } from "../../lib/errors";
import { wordCount } from "../../lib/utils";
import { cn } from "../../lib/utils";
import { Avatar } from "../common/Avatar";
import type { Tweet } from "../../types";

const MAX_WORDS = 100;

interface ComposeBoxProps {
  onPosted: (tweet: Tweet) => void;
}

export function ComposeBox({ onPosted }: ComposeBoxProps) {
  const { user, isAuthenticated } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);
  const [content, setContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const words = wordCount(content);
  const overLimit = words > MAX_WORDS;

  const handlePost = async () => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }
    const trimmed = content.trim();
    if (!trimmed || overLimit || isPosting) return;

    setIsPosting(true);
    try {
      const tweet = await createTweet({ content: trimmed });
      onPosted(tweet);
      setContent("");
      toast.success("Posted");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-zinc-200 bg-surface-0 p-3 dark:border-zinc-800 dark:bg-surface-1-dark">
      <div className="flex items-start gap-2.5">
        <Avatar src={user?.avatar} alt={user?.username ?? "you"} size={32} />
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Drop a one-liner..."
          rows={2}
          className="min-h-9 flex-1 resize-none bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:text-zinc-50"
        />
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span
          className={cn(
            "text-xs",
            overLimit ? "text-coral-500 font-medium" : "text-zinc-400 dark:text-zinc-500"
          )}
        >
          {words}/{MAX_WORDS} words
        </span>
        <button
          onClick={handlePost}
          disabled={!content.trim() || overLimit || isPosting}
          className="rounded-full bg-coral-500 px-4 py-1.5 text-sm font-medium text-white disabled:opacity-40"
        >
          Post
        </button>
      </div>
    </div>
  );
}
