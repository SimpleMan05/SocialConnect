import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon && <div className="text-4xl text-zinc-400 dark:text-zinc-600">{icon}</div>}
      <p className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
        {title}
      </p>
      {description && (
        <p className="max-w-xs text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
      )}
      {action}
    </div>
  );
}
