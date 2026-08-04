import { Link } from "react-router-dom";
import { IconMoodConfuzed } from "@tabler/icons-react";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <IconMoodConfuzed size={48} className="text-coral-500" />
      <div>
        <p className="font-display text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Nothing funny here
        </p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          This page doesn't exist, or it's been moved.
        </p>
      </div>
      <Link
        to="/"
        className="rounded-full bg-coral-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-coral-600"
      >
        Back to the feed
      </Link>
    </div>
  );
}
