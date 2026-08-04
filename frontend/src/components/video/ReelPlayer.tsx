import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { IconMessageCircle, IconShare3, IconVolume, IconVolumeOff } from "@tabler/icons-react";
import type { Video } from "../../types";
import { toggleVideoLike } from "../../api/likes";
import { LikeButton } from "../common/LikeButton";
import { FollowButton } from "../common/FollowButton";
import { Avatar } from "../common/Avatar";

interface ReelPlayerProps {
  video: Video;
  isActive: boolean;
  onOpenComments: () => void;
  /** desktop renders inside a constrained card, mobile fills the viewport */
  variant?: "mobile" | "desktop";
}

export function ReelPlayer({ video, isActive, onOpenComments, variant = "mobile" }: ReelPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const owner = typeof video.owner === "object" ? video.owner : null;

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (isActive) {
      el.currentTime = 0;
      el.play().catch(() => {
        // Autoplay with sound can be blocked by the browser - muted autoplay
        // (the default here) is exempt from that restriction in all major browsers.
      });
    } else {
      el.pause();
    }
  }, [isActive]);

  const handleShare = async () => {
    const url = `${window.location.origin}/watch/${video._id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: video.title, url });
      } catch {
        // user cancelled the share sheet - not an error worth surfacing
      }
    } else {
      await navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        src={video.videoFile}
        poster={video.thumbnail}
        muted={isMuted}
        loop
        playsInline
        className="h-full w-full object-cover"
        onClick={() => setIsMuted((m) => !m)}
      />

      {video.category && (
        <span className="absolute left-3 top-3 rounded-full bg-coral-500 px-2.5 py-1 text-xs font-medium text-coral-100">
          {video.category === "standup" ? "Standup" : "One-liner"}
        </span>
      )}

      <button
        onClick={() => setIsMuted((m) => !m)}
        aria-label={isMuted ? "Unmute" : "Mute"}
        className="absolute right-3 top-3 rounded-full bg-black/40 p-1.5 text-white"
      >
        {isMuted ? <IconVolumeOff size={18} /> : <IconVolume size={18} />}
      </button>

      <div className="absolute bottom-4 right-3 flex flex-col items-center gap-5">
        <LikeButton
          initialLiked={false}
          count={video.likesCount}
          onToggle={() => toggleVideoLike(video._id)}
          variant="light"
        />
        <button
          onClick={onOpenComments}
          className="flex flex-col items-center gap-1 text-white"
          aria-label="Open comments"
        >
          <IconMessageCircle size={24} />
          <span className="text-xs">Comment</span>
        </button>
        <button onClick={handleShare} className="flex flex-col items-center gap-1 text-white" aria-label="Share">
          <IconShare3 size={24} />
          <span className="text-xs">Share</span>
        </button>
      </div>

      <div className="absolute bottom-4 left-3 right-16 text-white">
        {owner && (
          <Link to={`/profile/${owner.username}`} className="mb-1.5 flex items-center gap-2">
            <Avatar src={owner.avatar} alt={owner.username} size={26} />
            <span className="text-sm font-medium">@{owner.username}</span>
            <FollowButton channelId={owner._id} initialFollowing={false} variant="light" />
          </Link>
        )}
        <p className="line-clamp-2 text-sm leading-snug">{video.title}</p>
      </div>

      {variant === "desktop" && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/30 to-transparent" />
      )}
    </div>
  );
}
