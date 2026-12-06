import { create } from "zustand";
import { secureStorage, STORAGE_KEYS } from "@/utils/storage";
import type { Session, User } from "@/types/api";

/* =====================================================================
   Auth session. Only the tokens are persisted (SecureStore has a small
   per-value limit); the user profile is re-fetched on app start.
   ===================================================================== */

type AuthStatus = "loading" | "authenticated" | "guest";

interface Tokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;

  setSession: (session: Session) => Promise<void>;
  setTokens: (tokens: Tokens) => Promise<void>;
  setUser: (user: User) => void;
  clearSession: () => Promise<void>;
  loadStoredTokens: () => Promise<Tokens | null>;
  markGuest: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "loading",
  user: null,
  accessToken: null,
  refreshToken: null,

  setSession: async ({ user, accessToken, refreshToken }) => {
    await secureStorage.set(STORAGE_KEYS.session, JSON.stringify({ accessToken, refreshToken }));
    set({ user, accessToken, refreshToken, status: "authenticated" });
  },

  setTokens: async ({ accessToken, refreshToken }) => {
    await secureStorage.set(STORAGE_KEYS.session, JSON.stringify({ accessToken, refreshToken }));
    set({ accessToken, refreshToken });
  },

  setUser: (user) => set({ user }),

  clearSession: async () => {
    await secureStorage.remove(STORAGE_KEYS.session);
    set({ user: null, accessToken: null, refreshToken: null, status: "guest" });
  },

  loadStoredTokens: async () => {
    const raw = await secureStorage.get(STORAGE_KEYS.session);
    if (!raw) return null;
    try {
      const tokens = JSON.parse(raw) as Tokens;
      if (!tokens.accessToken || !tokens.refreshToken) return null;
      set({ accessToken: tokens.accessToken, refreshToken: tokens.refreshToken });
      return tokens;
    } catch {
      return null;
    }
  },

  markGuest: () => set({ status: "guest" }),
}));

/* Selectors */
export const useIsAuthenticated = () => useAuthStore((s) => s.status === "authenticated");
export const useIsAdmin = () => useAuthStore((s) => s.status === "authenticated" && s.user?.role === "admin");
export const useCurrentUser = () => useAuthStore((s) => s.user);
