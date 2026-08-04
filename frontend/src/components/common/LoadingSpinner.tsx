import { cn } from "../../lib/utils";

export function LoadingSpinner({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={cn(
        "h-6 w-6 animate-spin rounded-full border-2 border-coral-500 border-t-transparent",
        className
      )}
    />
  );
}

export function FullScreenLoader() {
  return (
    <div className="flex h-full min-h-[50vh] w-full items-center justify-center">
      <LoadingSpinner />
    </div>
  );
}
