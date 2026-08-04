import { useState } from "react";
import { toast } from "sonner";
import { IconSend2 } from "@tabler/icons-react";
import {
  addCommentToTweet,
  addCommentToVideo,
  getTweetComments,
  getVideoComments,
} from "../../api/comments";
import { useAsync } from "../../hooks/useAsync";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { getErrorMessage } from "../../lib/errors";
import { formatRelativeTime } from "../../lib/utils";
import { Avatar } from "../common/Avatar";
import { ErrorCard } from "../common/ErrorCard";
import { EmptyState } from "../common/EmptyState";
import { LoadingSpinner } from "../common/LoadingSpinner";
import type { Comment } from "../../types";

interface CommentSectionProps {
  targetType: "video" | "tweet";
  targetId: string;
}

export function CommentSection({ targetType, targetId }: CommentSectionProps) {
  const { isAuthenticated, user } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [localComments, setLocalComments] = useState<Comment[]>([]);

  const { data, isLoading, error, refetch } = useAsync(
    () => (targetType === "video" ? getVideoComments(targetId) : getTweetComments(targetId)),
    [targetType, targetId]
  );

  const comments = [...localComments, ...(data ?? [])];

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }
    const content = draft.trim();
    if (!content) return;

    setIsPosting(true);
    try {
      const newComment =
        targetType === "video"
          ? await addCommentToVideo(targetId, content)
          : await addCommentToTweet(targetId, content);
      setLocalComments((prev) => [newComment, ...prev]);
      setDraft("");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsPosting(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        {error && <ErrorCard message={error} onRetry={refetch} />}

        {!error && isLoading && comments.length === 0 && (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        )}

        {!error && !isLoading && comments.length === 0 && (
          <EmptyState title="No comments yet" description="Be the first to say something." />
        )}

        {!error && comments.length > 0 && (
          <ul className="flex flex-col gap-4 px-4 py-3">
            {comments.map((comment) => {
              const owner = typeof comment.owner === "object" ? comment.owner : null;
              return (
                <li key={comment._id} className="flex gap-2.5">
                  <Avatar src={owner?.avatar} alt={owner?.username ?? "user"} size={30} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline gap-2">
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                        @{owner?.username ?? "unknown"}
                      </span>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">
                        {formatRelativeTime(comment.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">{comment.content}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
        <Avatar src={user?.avatar} alt={user?.username ?? "you"} size={30} />
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder="Add a comment..."
          className="flex-1 rounded-full bg-surface-2 px-4 py-2 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 dark:bg-surface-2-dark dark:text-zinc-50"
        />
        <button
          onClick={handleSubmit}
          disabled={isPosting || !draft.trim()}
          aria-label="Post comment"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-coral-500 text-white disabled:opacity-40"
        >
          <IconSend2 size={16} />
        </button>
      </div>
    </div>
  );
}
