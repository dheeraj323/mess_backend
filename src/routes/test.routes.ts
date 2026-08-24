import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { logger } from "../lib/logger.js";

export async function testRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // Successful endpoint with custom logging inside try-catch
  fastify.get("/test", async (request, reply) => {
    try {
      logger.info(
        {
          ip: request.ip,
          userAgent: request.headers["user-agent"],
        },
        "Executing GET /api/test route"
      );

      const responseData = {
        success: true,
        message: "Test route executed successfully",
        timestamp: new Date().toISOString(),
      };

      logger.info(responseData, "Successfully processed /api/test request");
      return reply.status(200).send(responseData);
    } catch (error) {
      logger.error(error as Error, "Error inside GET /api/test handler");
      return reply.status(500).send({
        success: false,
        error: "Internal Server Error",
        details: (error as Error).message,
      });
    }
  });

  // Error simulation endpoint with custom error logging inside try-catch
  fastify.get("/test-error", async (request, reply) => {
    try {
      logger.warn("Simulating an intentional error in /api/test-error route");

      // Intentionally throw an error to demonstrate error logging inside catch block
      throw new Error("Simulated failure in test-error route handler");
    } catch (error) {
      logger.error(error as Error, "Caught exception inside GET /api/test-error handler");
      return reply.status(500).send({
        success: false,
        error: "Simulated Error Caught",
        details: (error as Error).message,
      });
    }
  });
}

export default testRoutes;
