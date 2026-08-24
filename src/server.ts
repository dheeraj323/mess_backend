import Fastify from "fastify";
import cors from "@fastify/cors";
import { env } from "./config/env.js";
import swagger from "@fastify/swagger";
import ScalarApiReference from "@scalar/fastify-api-reference";
import { logger } from "./lib/logger.js";
import { testRoutes } from "./routes/test.routes.js";

const app = Fastify({
  loggerInstance: logger,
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
          }}})
    await app.register(ScalarApiReference, {
      routePrefix: "/reference",
    });
    await app.register(cors, {
      origin: env.CORS_ORIGIN,
    });

    await app.register(testRoutes, { prefix: "/api" });

    app.get("/", async () => {
      return {
        message: "Hostel Mess Backend API",
        status: "running",
      };
    });

    app.get("/api/health", async () => {
      return {
        status: "ok",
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

