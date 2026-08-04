import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

/**
 * Returns a ref to attach to a sentinel element near the bottom of a list.
 * Calls onLoadMore once when that sentinel scrolls into view, as long as
 * hasMore is true and nothing is already loading.
 */
export function useInfiniteScroll(onLoadMore: () => void, hasMore: boolean, isLoading: boolean) {
  const { ref, inView } = useInView({ rootMargin: "400px" });

  useEffect(() => {
    if (inView && hasMore && !isLoading) {
      onLoadMore();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, hasMore, isLoading]);

  return ref;
}
