import { IconAlertTriangle, IconRefresh } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

interface ErrorCardProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
  /** "inline" sits within a page/section, "full" fills the available space - use for a whole failed page load */
  variant?: "inline" | "full";
}

export function ErrorCard({
  title = "Couldn't load this",
  message,
  onRetry,
  className,
  variant = "inline",
}: ErrorCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-surface-1 px-6 text-center dark:border-zinc-800 dark:bg-surface-1-dark",
        variant === "full" ? "min-h-[50vh] justify-center py-16" : "py-10",
        className
      )}
      role="alert"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-coral-100 text-coral-600 dark:bg-coral-700/20 dark:text-coral-300">
        <IconAlertTriangle size={22} />
      </div>
      <div>
        <p className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
          {title}
        </p>
        <p className="mt-1 max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-1 flex items-center gap-1.5 rounded-full bg-coral-500 px-4 py-2 text-sm font-medium text-white hover:bg-coral-600"
        >
          <IconRefresh size={16} />
          Try again
        </button>
      )}
    </div>
  );
}
