/** Search params of the sign-in pages: where to go back to after signing in. */
export interface RedirectSearch {
  redirect?: string;
}

/** Accepts only same-site paths, so a crafted link cannot send guests elsewhere. */
export function parseRedirectSearch(search: Record<string, unknown>): RedirectSearch {
  const value = search["redirect"];
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//")
    ? { redirect: value }
    : {};
}
