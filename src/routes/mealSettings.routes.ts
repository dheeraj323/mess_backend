import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import * as mealSettingsController from "../controllers/mealSettings.controllers.ts";

export async function adminMealSettingsRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // Create a meal setting entry
  fastify.post("/", async (request, reply) => {
    const result = await mealSettingsController.createMealSettingController({
      body: request.body,
    });
    return reply.status(result.status).send(result);
  });

  // Update a meal setting entry by mealId (PATCH)
  fastify.patch("/:mealId", async (request, reply) => {
    console.log("level1")
    const { mealId } = request.params as { mealId: string };
    const result = await mealSettingsController.updateMealSettingController({
      mealId: parseInt(mealId, 10),
      body: request.body,
    });
    return reply.status(result.status).send(result);
  });

  // Get list of meal settings
  fastify.get("/", async (request, reply) => {
    const result = await mealSettingsController.getMealSettingsController();
    return reply.status(result.status).send(result);
  });

  // Get single meal setting by mealId
  fastify.get("/:mealId", async (request, reply) => {
    const { mealId } = request.params as { mealId: string };
    const result = await mealSettingsController.getMealSettingByIdController({
      mealId: parseInt(mealId, 10),
    });
    return reply.status(result.status).send(result);
  });

  // Delete a meal setting entry by mealId (DELETE)
  fastify.delete("/:mealId", async (request, reply) => {
    const { mealId } = request.params as { mealId: string };
    const result = await mealSettingsController.deleteMealSettingController({
      mealId: parseInt(mealId, 10),
    });
    return reply.status(result.status).send(result);
  });
}


export async function userMealSettingsRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  fastify.get("/", async (request, reply) => {
    const result = await mealSettingsController.getMealSettingsController();
    return reply.status(result.status).send(result);
  });

  // Get single meal setting by mealId
  fastify.get("/:mealId", async (request, reply) => {
    const { mealId } = request.params as { mealId: string };
    const result = await mealSettingsController.getMealSettingByIdController({
      mealId: parseInt(mealId, 10),
    });
    return reply.status(result.status).send(result);
  });

}

