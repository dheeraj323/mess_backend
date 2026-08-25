import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import { logger } from "../lib/logger.ts";
import * as userController from "../controllers/users.controllers.ts";
export async function usersRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.post("/signup", async (request, reply) => {
     return await userController.singupUserController({body:request.body})
  });
}

export default usersRoutes;
