import type { MouseEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";
import { useAuthStore } from "../../store/authStore";
import { useAuthGateStore } from "../../store/authGateStore";
import { primaryNavItems } from "./navConfig";

export function BottomNav() {
  const { isAuthenticated } = useAuthStore();
  const requireAuth = useAuthGateStore((s) => s.requireAuth);
  const navigate = useNavigate();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-zinc-200 bg-surface-0/95 pb-[env(safe-area-inset-bottom)] backdrop-blur dark:border-zinc-800 dark:bg-surface-1-dark/95 md:hidden"
      aria-label="Primary"
    >
      {primaryNavItems.map((item) => {
        const isCreate = item.to === "/upload";

        const handleClick = (e: MouseEvent) => {
          if (item.requiresAuth && !isAuthenticated) {
            e.preventDefault();
            requireAuth(() => navigate(item.to));
          }
        };

        if (isCreate) {
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={handleClick}
              className="flex flex-col items-center py-2"
              aria-label={item.label}
            >
              <span className="-mt-1 flex h-10 w-10 items-center justify-center rounded-xl bg-coral-500 text-white">
                <item.icon size={22} />
              </span>
            </NavLink>
          );
        }

        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={handleClick}
            className={({ isActive }) =>
              cn(
                "flex flex-col items-center gap-0.5 py-2.5 text-[11px]",
                isActive ? "text-coral-500 font-medium" : "text-zinc-500 dark:text-zinc-400"
              )
            }
          >
            {({ isActive }) => (
              <>
                <item.icon size={22} stroke={isActive ? 2.2 : 1.8} />
                {item.label}
              </>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}
