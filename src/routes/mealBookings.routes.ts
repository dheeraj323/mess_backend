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

  fastify.get("/active", async (request, reply) => {
    const { status, ...responseBody } =
      await mealBookingsController.getActiveBookingsForUserController({
        query: request.query,
      });
    return reply.status(status).send(responseBody);
  });

  fastify.get("/history", async (request, reply) => {
    const { status, ...responseBody } =
      await mealBookingsController.getUserBookingHistoryController({
        query: request.query,
      });
    return reply.status(status).send(responseBody);
  });

  fastify.post("/verify-token", async (request, reply) => {
    const { status, ...responseBody } =
      await mealBookingsController.verifyTokenController({
        body: request.body,
      });
    return reply.status(status).send(responseBody);
  });

  fastify.get("/:bookingId", async (request, reply) => {
    const { bookingId } = request.params as { bookingId: string };
    const { status, ...responseBody } =
      await mealBookingsController.getMealBookingByIdController({
        bookingId,
      });
    return reply.status(status).send(responseBody);
  });
}

export default userMealBookingsRoutes;
