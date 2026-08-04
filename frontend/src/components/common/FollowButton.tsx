import { useState } from "react";
import { toast } from "sonner";
import { toggleSubscription } from "../../api/subscriptions";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { getErrorMessage } from "../../lib/errors";
import { cn } from "../../lib/utils";

interface FollowButtonProps {
  channelId: string;
  initialFollowing: boolean;
  /** "light" for overlays on video, "solid" for profile pages */
  variant?: "light" | "solid";
  className?: string;
}

export function FollowButton({
  channelId,
  initialFollowing,
  variant = "solid",
  className,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing);
  const [isPending, setIsPending] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);

  // You can't follow yourself - hide entirely rather than show a confusing disabled button.
  if (user?._id === channelId) return null;

  const handleClick = async () => {
    if (!isAuthenticated) {
      requireAuth();
      return;
    }
    if (isPending) return;

    const nextFollowing = !following;
    setFollowing(nextFollowing);
    setIsPending(true);

    try {
      const result = await toggleSubscription(channelId);
      setFollowing(result.subscribed);
    } catch (error) {
      setFollowing(!nextFollowing);
      toast.error(getErrorMessage(error));
    } finally {
      setIsPending(false);
    }
  };

  const lightStyles = following
    ? "border border-white/70 text-white bg-white/10"
    : "border border-white text-white bg-transparent";

  const solidStyles = following
    ? "border border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-200"
    : "bg-plum-500 text-white hover:bg-plum-600";

  return (
    <button
      onClick={handleClick}
      disabled={isPending}
      className={cn(
        "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-60",
        variant === "light" ? lightStyles : solidStyles,
        className
      )}
    >
      {following ? "Following" : "Follow"}
    </button>
  );
}
