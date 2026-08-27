import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import * as mealBookingsController from "../controllers/mealBookings.controllers.ts";

export async function userMealBookingsRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.get("/status", async (request, reply) => {
    const { status, ...responseBody } =
      await mealBookingsController.getMealBookingStatusController({
        query: request.query,
      });
    return reply.status(status).send(responseBody);
  });
}

export default userMealBookingsRoutes;
