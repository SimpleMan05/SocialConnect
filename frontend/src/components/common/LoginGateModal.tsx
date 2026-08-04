import { AnimatePresence, motion } from "framer-motion";
import { IconX } from "@tabler/icons-react";
import { Link } from "react-router-dom";
import { useAuthGateStore } from "../../store/authGateStore";
import { APP_NAME } from "../../config/site";

export function LoginGateModal() {
  const { isOpen, close } = useAuthGateStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
        >
          <motion.div
            className="w-full max-w-sm rounded-t-2xl bg-surface-0 p-6 dark:bg-surface-1-dark md:rounded-2xl"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", damping: 28, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Join {APP_NAME}
              </h2>
              <button
                onClick={close}
                aria-label="Close"
                className="rounded-full p-1 text-zinc-500 hover:bg-surface-2 dark:hover:bg-surface-2-dark"
              >
                <IconX size={20} />
              </button>
            </div>
            <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
              Log in or create an account to like, follow, comment, and post your own jokes.
            </p>
            <div className="flex flex-col gap-3">
              <Link
                to="/login"
                onClick={close}
                className="rounded-full bg-coral-500 py-2.5 text-center text-sm font-medium text-white hover:bg-coral-600"
              >
                Log in
              </Link>
              <Link
                to="/register"
                onClick={close}
                className="rounded-full border border-zinc-300 py-2.5 text-center text-sm font-medium text-zinc-900 hover:bg-surface-2 dark:border-zinc-700 dark:text-zinc-50 dark:hover:bg-surface-2-dark"
              >
                Create account
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
