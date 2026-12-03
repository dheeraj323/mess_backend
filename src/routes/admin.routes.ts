import type { FastifyInstance, FastifyPluginOptions } from "fastify";
import * as adminController from "../controllers/admin.controllers.ts";

export async function adminRoutes(
  fastify: FastifyInstance,
  options: FastifyPluginOptions
) {
  // Dashboard stats
  fastify.get("/dashboard-stats", async (request, reply) => {
    const result = await adminController.getAdminDashboardStatsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // All bookings
  fastify.get("/bookings", async (request, reply) => {
    const result = await adminController.getAdminBookingsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // All students
  fastify.get("/students", async (request, reply) => {
    const result = await adminController.getAdminStudentsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // Student detail by userId
  fastify.get("/students/:userId", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const result = await adminController.getAdminStudentByIdController({
      userId: parseInt(userId, 10),
    });
    return reply.status(result.status).send(result);
  });

  // Update student status
  fastify.patch("/students/:userId/status", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const body = request.body as { status: string };
    const result = await adminController.updateAdminStudentStatusController({
      userId: parseInt(userId, 10),
      status: body?.status || "active",
    });
    return reply.status(result.status).send(result);
  });

  // Update student profile (hostel, room, rollNumber, etc.)
  fastify.patch("/students/:userId/profile", async (request, reply) => {
    const { userId } = request.params as { userId: string };
    const body = request.body as Record<string, any>;
    const result = await adminController.updateAdminStudentProfileController({
      userId: parseInt(userId, 10),
      body,
    });
    return reply.status(result.status).send(result);
  });

  // All staff
  fastify.get("/staff", async (request, reply) => {
    const result = await adminController.getAdminStaffController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // Token scan attempts
  fastify.get("/token-attempts", async (request, reply) => {
    const result = await adminController.getAdminTokenAttemptsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // Reports
  fastify.get("/reports", async (request, reply) => {
    const result = await adminController.getAdminReportsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });

  // All payments
  fastify.get("/payments", async (request, reply) => {
    const result = await adminController.getAdminPaymentsController({
      query: request.query,
    });
    return reply.status(result.status).send(result);
  });
}

export default adminRoutes;
