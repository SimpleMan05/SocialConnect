import { AnimatePresence, motion } from "framer-motion";
import { IconX } from "@tabler/icons-react";
import { CommentSection } from "./CommentSection";

interface CommentSheetProps {
  isOpen: boolean;
  onClose: () => void;
  targetType: "video" | "tweet";
  targetId: string;
}

export function CommentSheet({ isOpen, onClose, targetType, targetId }: CommentSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end bg-black/50 md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="flex h-[70vh] w-full flex-col rounded-t-2xl bg-surface-0 dark:bg-surface-1-dark"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 32, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.4 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 120) onClose();
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <span className="mx-auto h-1 w-10 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <button
                onClick={onClose}
                aria-label="Close comments"
                className="absolute right-4 rounded-full p-1 text-zinc-500 hover:bg-surface-2 dark:hover:bg-surface-2-dark"
              >
                <IconX size={18} />
              </button>
            </div>
            <CommentSection targetType={targetType} targetId={targetId} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
