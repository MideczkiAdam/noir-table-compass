import type { AuthSession } from "@/types";

const SESSION_KEY = "foglalas.session";

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as { token?: unknown; user?: unknown };
  if (typeof candidate.token !== "string") return false;
  if (typeof candidate.user !== "object" || candidate.user === null) return false;
  const user = candidate.user as { id?: unknown; name?: unknown; email?: unknown };
  return (
    typeof user.id === "string" && typeof user.name === "string" && typeof user.email === "string"
  );
}

/** Reads the persisted session. Returns null on the server and when signed out. */
export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return isAuthSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function storeSession(session: AuthSession): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearStoredSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}
