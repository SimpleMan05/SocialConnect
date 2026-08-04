import { create } from "zustand";
import { getCurrentUser, loginUser, logoutUser, type LoginPayload } from "../api/auth";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  /** true while we're checking for an existing session on first app load */
  isInitializing: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  /** call once on app mount - tries to restore a session from the auth cookies */
  initializeAuth: () => Promise<void>;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitializing: true,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  login: async (payload) => {
    const result = await loginUser(payload);
    set({ user: result.user, isAuthenticated: true });
  },

  logout: async () => {
    try {
      await logoutUser();
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },

  initializeAuth: async () => {
    try {
      const user = await getCurrentUser();
      set({ user, isAuthenticated: true, isInitializing: false });
    } catch {
      // No valid session - that's a completely normal state for a guest visitor.
      set({ user: null, isAuthenticated: false, isInitializing: false });
    }
  },
}));
