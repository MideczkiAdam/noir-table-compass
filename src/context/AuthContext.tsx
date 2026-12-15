import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { authService } from "@/services/authService";
import { clearStoredSession, getStoredSession, storeSession } from "@/services/sessionStore";
import type { AuthSession, LoginInput, RegisterInput, User } from "@/types";

export interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  /** False until the persisted session has been read in the browser. */
  isReady: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady, setIsReady] = useState(false);

  // The session lives in localStorage, so it is read after hydration, never during render.
  useEffect(() => {
    setSession(getStoredSession());
    setIsReady(true);
    const onStorage = () => setSession(getStoredSession());
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const login = useCallback(async (input: LoginInput) => {
    const next = await authService.login(input);
    storeSession(next);
    setSession(next);
    return next.user;
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const next = await authService.register(input);
    storeSession(next);
    setSession(next);
    return next.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      clearStoredSession();
      setSession(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user: session?.user ?? null,
      token: session?.token ?? null,
      isAuthenticated: session !== null,
      isReady,
      login,
      register,
      logout,
    }),
    [session, isReady, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
