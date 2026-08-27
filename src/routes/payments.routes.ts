import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import * as paymentController from "../controllers/payments.controllers.ts";

export async function paymentsRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.post("/create-order", async (request, reply) => {
    const result = await paymentController.createPaymentOrderController({
      body: request.body,
    });
    return reply.status(result.status).send(result);
  });

  fastify.post("/verify", async (request, reply) => {
    const { status, ...responseBody } =
      await paymentController.verifyPaymentController({
        body: request.body,
      });
    return reply.status(status).send(responseBody);
  });
}

export default paymentsRoutes;
