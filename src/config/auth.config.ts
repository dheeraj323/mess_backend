import { env } from "./env.ts";

/**
 * List of public routes (exact paths) that do not require authentication token.
 */
export const PUBLIC_ROUTES = [
  "/",
  "/users/signup",
  "/api/test",
  "/api/test-error",
];

/**
 * List of public route prefixes that do not require authentication token.
 */
export const PUBLIC_ROUTE_PREFIXES = [
  "/reference",
  "/documentation",
];

/**
 * Checks whether a given request URL is a public route.
 */
export function isPublicRoute(url: string): boolean {
  const pathname = url.split("?")[0] || url;

  if (PUBLIC_ROUTES.includes(pathname)) {
    return true;
  }

  return PUBLIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * Validates the auth-secret-token header against backend generated token.
 */
export function validateAuthToken(tokenHeader?: string | string[]): boolean {
  if (!tokenHeader) {
    return false;
  }
  const token = Array.isArray(tokenHeader) ? tokenHeader[0] : tokenHeader;
  return token === env.AUTH_SECRET_TOKEN;
}
