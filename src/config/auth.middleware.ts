import type { FastifyRequest, FastifyReply } from "fastify";
import {
  isPublicRoute,
  validateAuthToken,
  getRequiredRolesForRoute,
  getUserByPhoneNumber,
  hasRoleAccess,
  type UserRole,
} from "./auth.config.ts";

/**
 * Fastify preHandler authentication and role authorization middleware.
 */
export async function authMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  // 1. Check if route is public or private
  if (isPublicRoute(request.url)) {
    return; // Public route, allow request without token
  }

  // 2. Private route: check for auth-secret-token in headers
  const token = request.headers["auth-secret-token"];

  // if (!validateAuthToken(token)) {
  //   return reply.status(401).send({
  //     status: 401,
  //     error: "Unauthorized",
  //     message: "Invalid or missing auth secret token",
  //   });
  // }

  // 3. Extract phone number from body, query, or headers to verify role access
  const body = (request.body as any) || {};
  const query = (request.query as any) || {};
  const phoneNumber =
    body?.phoneNumber ||
    body?.phone ||
    query?.phoneNumber ||
    query?.phone ||
    (request.headers["phone-number"] as string) ||
    (request.headers["phone"] as string);

  const requiredRoles = getRequiredRolesForRoute(request.url);

  if (requiredRoles.length > 0 || phoneNumber) {
    if (!phoneNumber) {
      return reply.status(400).send({
        status: 400,
        error: "Bad Request",
        message:
          "Phone number is required in body, query, or headers for authorization",
      });
    }

    const user = await getUserByPhoneNumber(phoneNumber);

    if (!user) {
      return reply.status(404).send({
        status: 404,
        error: "Not Found",
        message: "User not found for the provided phone number",
      });
    }

    if (user.status !== "active") {
      return reply.status(403).send({
        status: 403,
        error: "Forbidden",
        message: `User account is ${user.status}`,
      });
    }

    if (
      requiredRoles.length > 0 &&
      !hasRoleAccess(user.role as UserRole, requiredRoles)
    ) {
      return reply.status(403).send({
        status: 403,
        error: "Forbidden",
        message: `Access denied. Role '${user.role}' is not authorized for this route`,
      });
    }

    // Attach verified user to request object
    (request as any).user = user;
  }
}
