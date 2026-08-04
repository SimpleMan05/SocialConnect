import type { MouseEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  IconLayoutDashboard,
  IconLogout,
  IconMoon,
  IconSettings,
  IconSun,
} from "@tabler/icons-react";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { useThemeStore } from "../../store/themeStore";
import { primaryNavItems } from "./navConfig";
import { Avatar } from "../common/Avatar";
import { Wordmark } from "../common/Wordmark";

export function Sidebar() {
  const { isAuthenticated, user, logout } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const handleGatedClick = (requiresAuth: boolean | undefined, to: string) => (e: MouseEvent) => {
    if (requiresAuth && !isAuthenticated) {
      e.preventDefault();
      requireAuth(() => navigate(to));
    }
  };

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-zinc-200 bg-surface-0 px-3 py-6 dark:border-zinc-800 dark:bg-surface-1-dark md:flex">
      <div className="mb-8 px-3">
        <NavLink to="/" className="font-display text-xl font-bold text-zinc-900 dark:text-zinc-50">
          {/* Social<span className="text-coral-500">Connect</span> */}
          <Wordmark size="md" className="mb-8 px-3" />
        </NavLink>
      </div>

      <nav className="flex flex-1 flex-col gap-1" aria-label="Primary">
        {primaryNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={handleGatedClick(item.requiresAuth, item.to)}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-coral-100 text-coral-600 dark:bg-coral-700/20 dark:text-coral-300"
                  : "text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
              )
            }
          >
            <item.icon size={22} />
            {item.label}
          </NavLink>
        ))}

        <NavLink
          to="/dashboard"
          onClick={handleGatedClick(true, "/dashboard")}
          className={({ isActive }) =>
            cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-plum-100 text-plum-600 dark:bg-plum-600/20 dark:text-plum-300"
                : "text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
            )
          }
        >
          <IconLayoutDashboard size={22} />
          Dashboard
        </NavLink>
      </nav>

      <div className="flex flex-col gap-1 border-t border-zinc-200 pt-3 dark:border-zinc-800">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
        >
          {theme === "dark" ? <IconSun size={20} /> : <IconMoon size={20} />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </button>

        {isAuthenticated ? (
          <>
            <NavLink
              to="/settings"
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
            >
              <IconSettings size={20} />
              Settings
            </NavLink>
            <button
              onClick={() => logout()}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-zinc-600 hover:bg-surface-2 dark:text-zinc-300 dark:hover:bg-surface-2-dark"
            >
              <IconLogout size={20} />
              Log out
            </button>
            <div className="mt-2 flex items-center gap-2 px-3 py-2">
              <Avatar src={user?.avatar} alt={user?.username ?? "You"} size={28} />
              <span className="truncate text-sm text-zinc-700 dark:text-zinc-300">
                @{user?.username}
              </span>
            </div>
          </>
        ) : (
          <NavLink
            to="/login"
            className="mt-1 rounded-xl bg-coral-500 px-3 py-2.5 text-center text-sm font-medium text-white hover:bg-coral-600"
          >
            Log in
          </NavLink>
        )}
      </div>
    </aside>
  );
}
