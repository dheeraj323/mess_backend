import { env } from "./env.ts";
import { db } from "../db/index.ts";
import { usersTable } from "../../drizzle/schema.ts";
import { eq } from "drizzle-orm";

export type UserRole = "admin" | "staff" | "student";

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

/**
 * Determines required user roles based on URL path.
 */
export function getRequiredRolesForRoute(url: string): UserRole[] {
  const pathname = url.split("?")[0] || url;

  if (pathname.startsWith("/admin") || pathname.includes("/admin/")) {
    return ["admin"];
  }

  if (pathname.startsWith("/staff") || pathname.includes("/staff/")) {
    return ["staff"];
  }

  if (pathname.startsWith("/student") || pathname.includes("/student/")) {
    return ["student"];
  }

  return [];
}

/**
 * Fetches user details from database using phone number.
 */
export async function getUserByPhoneNumber(phoneNumber: string) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.phoneNumber, phoneNumber))
    .limit(1);

  return user || null;
}

/**
 * Checks whether a user role matches any of the required route roles.
 */
export function hasRoleAccess(userRole: UserRole, requiredRoles: UserRole[]): boolean {
  if (requiredRoles.length === 0) return true;
  return requiredRoles.includes(userRole);
}

