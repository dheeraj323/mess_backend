import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./config/env.ts";
import swagger from "@fastify/swagger";
import ScalarApiReference from "@scalar/fastify-api-reference";
import { logger } from "./lib/logger.ts";
import { testRoutes } from "./routes/test.routes.ts";
import { usersRoutes } from "./routes/users.routes.ts";
import { isPublicRoute, validateAuthToken } from "./config/auth.config.ts";

const app = Fastify({
  loggerInstance: logger,
});

app.addHook("preHandler", async (request, reply) => {
  // Check if route is public or private
  if (isPublicRoute(request.url)) {
    return; // Public route, allow request without token
  }

  console.log("level")
  // Private route: check for auth-secret-token in headers
  const token = request.headers["auth-secret-token"];
  console.log("auth token in",token)
  // if (!validateAuthToken(token)) {
  //   return reply.status(401).send({
  //     status: 401,
  //     error: "Unauthorized",
  //     message: "Invalid or missing auth secret token",
  //   });
  // }
});

async function start() {
  try {
    await app.register(swagger,
      {
        openapi: {
          openapi: "3.0.3",
          info: {
            title: "Hostel Mess API",
            description: "API for the Hostel Mess Digital Meal Token Platform",
            version: "1.0.0",
          }
        }
      })
    await app.register(ScalarApiReference, {
      routePrefix: "/reference",
    });
    await app.register(cors, {
      origin: env.CORS_ORIGIN,
    });

    await app.register(testRoutes, { prefix: "/api" });

    await app.register(usersRoutes, { prefix: "/users" });

    app.get("/", async () => {
      return {
        message: "Hostel Mess Backend API",
        status: "running",
      };
    });

    await app.listen({
      port: env.PORT,
      host: env.HOST,
    });
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

start();

