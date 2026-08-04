import { useState } from "react";
import { motion } from "framer-motion";
import { IconHeart, IconHeartFilled } from "@tabler/icons-react";
import { toast } from "sonner";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { getErrorMessage } from "../../lib/errors";
import { formatCount } from "../../lib/utils";
import { cn } from "../../lib/utils";

interface LikeButtonProps {
  initialLiked?: boolean;
  count: number;
  onToggle: () => Promise<{ liked: boolean }>;
  size?: number;
  /** "light" for overlays on dark video backgrounds, "default" for cards on normal surfaces */
  variant?: "default" | "light";
  showCount?: boolean;
  className?: string;
}

export function LikeButton({
  initialLiked = false,
  count,
  onToggle,
  size = 24,
  variant = "default",
  showCount = true,
  className,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [displayCount, setDisplayCount] = useState(count);
  const [isPending, setIsPending] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);

  const handleClick = async () => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }
    if (isPending) return;

    // optimistic update
    const nextLiked = !liked;
    setLiked(nextLiked);
    setDisplayCount((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));
    setIsPending(true);

    try {
      const result = await onToggle();
      setLiked(result.liked);
    } catch (error) {
      // roll back on failure
      setLiked(!nextLiked);
      setDisplayCount((c) => (nextLiked ? Math.max(0, c - 1) : c + 1));
      toast.error(getErrorMessage(error));
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      aria-pressed={liked}
      aria-label={liked ? "Unlike" : "Like"}
      className={cn("flex flex-col items-center gap-1", className)}
    >
      <motion.span
        animate={liked ? { scale: [1, 1.3, 1] } : { scale: 1 }}
        transition={{ duration: 0.25 }}
        className={cn(
          liked
            ? "text-coral-500"
            : variant === "light"
              ? "text-white"
              : "text-zinc-500 dark:text-zinc-400"
        )}
      >
        {liked ? <IconHeartFilled size={size} /> : <IconHeart size={size} />}
      </motion.span>
      {showCount && (
        <span
          className={cn(
            "text-xs",
            variant === "light" ? "text-white" : "text-zinc-500 dark:text-zinc-400"
          )}
        >
          {formatCount(displayCount)}
        </span>
      )}
    </button>
  );
}
