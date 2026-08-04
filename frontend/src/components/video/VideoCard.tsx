import { Link } from "react-router-dom";
import { IconPlayerPlayFilled } from "@tabler/icons-react";
import type { Video } from "../../types";
import { formatCount } from "../../lib/utils";

export function VideoCard({ video }: { video: Video }) {
  const owner = typeof video.owner === "object" ? video.owner : null;

  return (
    <Link to={`/watch/${video._id}`} className="group flex flex-col gap-2">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-surface-2 dark:bg-surface-2-dark">
        <img
          src={video.thumbnail}
          alt={video.title}
          className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-opacity group-hover:bg-black/20 group-hover:opacity-100">
          <IconPlayerPlayFilled size={28} className="text-white drop-shadow" />
        </div>
        <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white">
          {formatCount(video.views)} views
        </span>
      </div>
      <div className="flex gap-2">
        {owner && (
          <img
            src={owner.avatar}
            alt={owner.username}
            className="mt-0.5 h-6 w-6 shrink-0 rounded-full object-cover"
          />
        )}
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-50">
            {video.title}
          </p>
          {owner && (
            <p className="truncate text-xs text-zinc-500 dark:text-zinc-400">
              @{owner.username}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
