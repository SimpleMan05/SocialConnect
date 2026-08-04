import type { ReactNode } from "react";
import { Link } from "react-router-dom";

interface ShelfProps {
  title: string;
  seeAllHref?: string;
  isEmpty?: boolean;
  emptyMessage?: string;
  children: ReactNode;
}

export function Shelf({ title, seeAllHref, isEmpty, emptyMessage, children }: ShelfProps) {
  return (
    <section className="px-4 py-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-50">
          {title}
        </h2>
        {seeAllHref && !isEmpty && (
          <Link to={seeAllHref} className="text-xs font-medium text-coral-500">
            See all
          </Link>
        )}
      </div>
      {isEmpty ? (
        <p className="text-sm text-zinc-400 dark:text-zinc-500">{emptyMessage}</p>
      ) : (
        children
      )}
    </section>
  );
}
