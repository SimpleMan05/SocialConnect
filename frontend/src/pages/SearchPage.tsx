import { useEffect, useState } from "react";
import { IconSearch } from "@tabler/icons-react";
import { getAllVideos } from "../api/videos";
import type { ContentCategory, Video } from "../types";
import { VideoGrid } from "../components/video/VideoGrid";
import { useInfiniteScroll } from "../hooks/useInfiniteScroll";
import { LoadingSpinner } from "../components/common/LoadingSpinner";
import { getErrorMessage } from "../lib/errors";
import { cn } from "../lib/utils";

const categories: { value: ContentCategory | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "standup", label: "Standup" },
  { value: "one-liner", label: "One-liner" },
];

export function SearchPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ContentCategory | "">("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handle = setTimeout(() => {
      let cancelled = false;
      setIsLoading(true);
      setError(null);

      getAllVideos({ page: 1, limit: 12, query: query || undefined, category: category || undefined })
        .then((result) => {
          if (cancelled) return;
          setVideos(result.videos);
          setPage(1);
          setTotalPages(result.totalPages);
        })
        .catch((err) => !cancelled && setError(getErrorMessage(err)))
        .finally(() => !cancelled && setIsLoading(false));

      return () => {
        cancelled = true;
      };
    }, 350); // debounce so we're not firing a request on every keystroke

    return () => clearTimeout(handle);
  }, [query, category]);

  const loadMore = () => {
    if (page >= totalPages || isLoading) return;
    setIsLoading(true);
    getAllVideos({ page: page + 1, limit: 12, query: query || undefined, category: category || undefined })
      .then((result) => {
        setVideos((prev) => [...prev, ...result.videos]);
        setPage(result.page);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  };

  const sentinelRef = useInfiniteScroll(loadMore, page < totalPages, isLoading);

  return (
    <div className="mx-auto max-w-4xl px-4 py-5">
      <div className="relative mb-4">
        <IconSearch size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search clips by title or description..."
          className="w-full rounded-full border border-zinc-300 bg-surface-0 py-2.5 pl-10 pr-4 text-sm text-zinc-900 outline-none focus:border-coral-500 dark:border-zinc-700 dark:bg-surface-1-dark dark:text-zinc-50"
        />
      </div>

      <div className="mb-4 flex gap-2">
        {categories.map((c) => (
          <button
            key={c.value || "all"}
            onClick={() => setCategory(c.value)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-medium",
              category === c.value
                ? "bg-coral-500 text-white"
                : "bg-surface-2 text-zinc-600 dark:bg-surface-2-dark dark:text-zinc-300"
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <VideoGrid
        videos={videos}
        isLoading={isLoading && videos.length === 0}
        error={error}
        emptyTitle="No clips found"
        emptyDescription="Try a different search term or category."
      />
      <div ref={sentinelRef} className="flex justify-center py-4">
        {isLoading && videos.length > 0 && <LoadingSpinner />}
      </div>
    </div>
  );
}
