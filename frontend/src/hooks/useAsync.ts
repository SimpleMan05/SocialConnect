import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../lib/errors";

interface UseAsyncResult<T> {
  data: T | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Wraps any async fetcher with loading/error/data state, so every page that
 * hits the API gets the same handled-failure behavior (an ErrorCard with
 * retry) instead of an uncaught promise rejection or a crash.
 *
 * deps mirrors useEffect's dependency array - pass the values the fetcher
 * closes over (e.g. [videoId]) so it re-runs when they change.
 */
export function useAsync<T>(fetcher: () => Promise<T>, deps: unknown[]): UseAsyncResult<T> {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [retryToken, setRetryToken] = useState(0);

  const run = useCallback(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    fetcherRef
      .current()
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch((err) => {
        if (!cancelled) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, retryToken]);

  useEffect(() => run(), [run]);

  const refetch = useCallback(() => setRetryToken((t) => t + 1), []);

  return { data, isLoading, error, refetch };
}
