import { create } from "zustand";

interface AuthGateState {
  isOpen: boolean;
  /** the action to run automatically once login succeeds, if any */
  pendingAction: (() => void) | null;
  requireAuth: (action?: () => void) => void;
  close: () => void;
  resolvePendingAction: () => void;
}

/**
 * Any component that needs a logged-in user for an action (like, follow,
 * comment, upload, post a tweet) calls requireAuth() first. The caller
 * doesn't need to know whether the user is logged in - the components that
 * use this should check useAuthStore().isAuthenticated themselves, and only
 * call requireAuth() as the "not logged in" branch. This just centralizes
 * *what happens next* (open one shared login sheet) instead of every button
 * building its own modal.
 */
export const useAuthGateStore = create<AuthGateState>((set, get) => ({
  isOpen: false,
  pendingAction: null,

  requireAuth: (action) => {
    set({ isOpen: true, pendingAction: action ?? null });
  },

  close: () => set({ isOpen: false, pendingAction: null }),

  resolvePendingAction: () => {
    const action = get().pendingAction;
    set({ isOpen: false, pendingAction: null });
    if (action) action();
  },
}));
