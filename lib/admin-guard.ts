/** Where an unauthenticated admin visit should be sent, or null if it is fine. */
export function adminRedirectTarget(pathname: string, isLoading: boolean, isAuthenticated: boolean): string | null {
  if (isLoading || isAuthenticated) return null;
  return `/admin/login?next=${encodeURIComponent(pathname || "/admin")}`;
}
