import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { logger } from "../lib/logger.ts";
import * as userController from "../controllers/users.controllers.ts";
export async function usersRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.post("/signup", async (request, reply) => {
    const result = await userController.singupUserController({ body: request.body });
    return reply.status(result.status || 200).send(result);
  });
}

export default usersRoutes;
