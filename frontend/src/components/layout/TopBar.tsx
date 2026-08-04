import { Link, useNavigate } from "react-router-dom";
import { IconLayoutDashboard } from "@tabler/icons-react";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { Wordmark } from "../common/Wordmark";

export function TopBar() {
  const { isAuthenticated } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-zinc-200 bg-surface-0/95 px-4 py-3 backdrop-blur dark:border-zinc-800 dark:bg-surface-1-dark/95 md:hidden">
      <Link to="/" className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
        {/* Social<span className="text-coral-500">Connect</span> */}
        <Wordmark size="sm" />
      </Link>
      <button
        aria-label="Dashboard"
        onClick={() =>
          isAuthenticated ? navigate("/dashboard") : requireAuth(() => navigate("/dashboard"))
        }
        className="rounded-full p-1.5 text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
      >
        <IconLayoutDashboard size={22} />
      </button>
    </header>
  );
}
