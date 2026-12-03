import * as adminService from "../services/admin.services.ts";
import logger from "../lib/logger.ts";

export async function getAdminBookingsController({ query }: { query: any }) {
  try {
    const result = await adminService.getAdminBookingsService({
      search: query?.search || "",
      mealType: query?.mealType || "",
      tokenStatus: query?.tokenStatus || "",
      date: query?.date || "",
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminBookingsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminStudentsController({ query }: { query: any }) {
  try {
    const result = await adminService.getAdminStudentsService({
      search: query?.search || "",
      hostel: query?.hostel || "",
      status: query?.status || "",
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminStudentsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminStudentByIdController({ userId }: { userId: number }) {
  try {
    const result = await adminService.getAdminStudentByIdService(userId);
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminStudentByIdController");
    const isNotFound = error?.message?.includes("not found");
    return { status: isNotFound ? 404 : 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function updateAdminStudentStatusController({
  userId,
  status,
}: {
  userId: number;
  status: string;
}) {
  try {
    const result = await adminService.updateStudentStatusService(userId, status);
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in updateAdminStudentStatusController");
    const isNotFound = error?.message?.includes("not found");
    return { status: isNotFound ? 404 : 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function updateAdminStudentProfileController({
  userId,
  body,
}: {
  userId: number;
  body: any;
}) {
  try {
    const hostel = body?.hostel || body?.hostelName;
    const room = body?.room || body?.roomNumber;
    const result = await adminService.updateAdminStudentProfileService({
      userId,
      hostel,
      room,
      rollNumber: body?.rollNumber,
      name: body?.name,
      email: body?.email,
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in updateAdminStudentProfileController");
    const isNotFound = error?.message?.includes("not found");
    return { status: isNotFound ? 404 : 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminStaffController({ query }: { query: any }) {
  try {
    const result = await adminService.getAdminStaffService({
      search: query?.search || "",
      role: query?.role || "",
      status: query?.status || "",
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminStaffController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminTokenAttemptsController({ query }: { query: any }) {
  try {
    const result = await adminService.getAdminTokenAttemptsService({
      search: query?.search || "",
      resultFilter: query?.resultFilter || "",
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminTokenAttemptsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminReportsController({ query }: { query: any }) {
  try {
    const rawDate = query?.date;
    const isValid = rawDate && (rawDate === "all" || (/^\d{4}-\d{2}-\d{2}$/.test(rawDate) && !isNaN(new Date(rawDate).getTime())));
    const date = isValid ? rawDate : new Date().toISOString().slice(0, 10);
    const result = await adminService.getAdminReportsService(date);
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminReportsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminDashboardStatsController({ query }: { query: any }) {
  try {
    const rawDate = query?.date;
    const isValid = rawDate && (rawDate === "all" || (/^\d{4}-\d{2}-\d{2}$/.test(rawDate) && !isNaN(new Date(rawDate).getTime())));
    const date = isValid ? rawDate : new Date().toISOString().slice(0, 10);
    const result = await adminService.getAdminDashboardStatsService(date);
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminDashboardStatsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}

export async function getAdminPaymentsController({ query }: { query: any }) {
  try {
    const result = await adminService.getAdminPaymentsService({
      search: query?.search || "",
      status: query?.status || "",
    });
    return { status: 200, success: true, data: result };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in getAdminPaymentsController");
    return { status: 500, success: false, message: error?.message || "Internal Server Error" };
  }
}
