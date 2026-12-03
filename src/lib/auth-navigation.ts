const appOrigin = "https://yogovoyage.invalid";

export const sessionChangeKey = "yogo-session-changed";

export function getAuthRedirect(next: string | undefined, role?: string) {
  const isAdmin = role === "SUPERADMIN";
  const fallback = isAdmin ? "/admin" : "/account";
  if (!next || !next.startsWith("/") || next.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(next)) {
    return fallback;
  }

  try {
    const url = new URL(next, appOrigin);
    if (url.origin !== appOrigin) return fallback;

    const pathname = decodeURIComponent(url.pathname).toLowerCase();
    if (/[\\\u0000-\u001f\u007f]/.test(pathname) || pathname.startsWith("//")) return fallback;
    if (/^\/(login|register)(\/|$)/.test(pathname)) return fallback;
    if (!isAdmin && /^\/admin(\/|$)/.test(pathname)) return fallback;

    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}

export function navigateAfterAuth(path: string) {
  try {
    window.localStorage.setItem(sessionChangeKey, crypto.randomUUID());
  } catch {
    // Navigation still works when storage is blocked.
  }
  // Start a fresh request with the new cookie instead of reusing prefetched UI.
  window.location.replace(path);
}
