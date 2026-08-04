import { CommentSection } from "./CommentSection";

interface CommentPanelProps {
  targetType: "video" | "tweet";
  targetId: string;
}

export function CommentPanel({ targetType, targetId }: CommentPanelProps) {
  return (
    <div className="hidden h-full w-[360px] shrink-0 flex-col border-l border-zinc-200 bg-surface-0 dark:border-zinc-800 dark:bg-surface-1-dark md:flex">
      <div className="border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <p className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          Comments
        </p>
      </div>
      <CommentSection targetType={targetType} targetId={targetId} />
    </div>
  );
}
