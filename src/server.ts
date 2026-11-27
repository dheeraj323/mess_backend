import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./config/env.ts";
import swagger from "@fastify/swagger";
import ScalarApiReference from "@scalar/fastify-api-reference";
import { logger } from "./lib/logger.ts";
import { testRoutes } from "./routes/test.routes.ts";
import { usersRoutes } from "./routes/users.routes.ts";
import { paymentsRoutes } from "./routes/payments.routes.ts";
import { adminMealSettingsRoutes,userMealSettingsRoutes } from "./routes/mealSettings.routes.ts";
import { userMealBookingsRoutes } from "./routes/mealBookings.routes.ts";
import { adminRoutes } from "./routes/admin.routes.ts";
import { authMiddleware } from "./config/auth.middleware.ts";

const app = Fastify({
  loggerInstance: logger,
  ignoreTrailingSlash: true,
});

// app.addHook("preHandler", authMiddleware);

// app.addHook("preHandler", async (request, reply) => {
//   console.log("url", request.url);
//   console.log("body", request.body);
// });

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
      origin: !env.CORS_ORIGIN || env.CORS_ORIGIN === "*" ? true : env.CORS_ORIGIN,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
      credentials: true,
    });

    await app.register(testRoutes, { prefix: "/api" });

    await app.register(usersRoutes, { prefix: "/users" });

    await app.register(paymentsRoutes, { prefix: "/payments" });

    await app.register(adminMealSettingsRoutes, { prefix: "/admin/meal-settings" });
    await app.register(userMealSettingsRoutes, { prefix: "/user/meal-settings" });
    await app.register(userMealBookingsRoutes, { prefix: "/user/meal-bookings" });
    await app.register(adminRoutes, { prefix: "/admin" });

    app.get("/", async () => {
      return {
        message: "Hostel Mess Backend API go to http://127.0.0.1:5000/reference/",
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

