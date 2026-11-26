import * as mealBookingsService from "../services/mealBookings.services.ts";
import logger from "../lib/logger.ts";

export async function getMealBookingStatusController({
  query,
}: {
  query: any;
}) {
  try {

    const userId = query?.userId ? Number(query.userId) : NaN;
    const mealId = query?.mealId ? Number(query.mealId) : NaN;
    const mealDate = query?.mealDate ? String(query.mealDate) : "";
    console.log(query)
    const result = await mealBookingsService.getMealBookingStatusService({
      userId,
      mealId,
      mealDate,
    });

    return {
      status: 200,
      success: true,
      isBooked: result.isBooked,
      ...(result.booking ? { booking: result.booking } : {}),
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in getMealBookingStatusController"
    );
    const isValidationError =
      error?.message?.includes("Valid userId") ||
      error?.message?.includes("Valid mealId") ||
      error?.message?.includes("Valid mealDate") ||
      error?.message?.includes("Invalid mealDate");
    const isNotFound = error?.message?.includes("not found");

    const status = isValidationError ? 400 : isNotFound ? 404 : 500;

    return {
      status,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function getMealBookingByIdController({
  bookingId,
}: {
  bookingId: string;
}) {
  try {
    const mealBookingId = Number(bookingId);
    const booking = await mealBookingsService.getMealBookingByIdService(mealBookingId);

    return {
      status: 200,
      success: true,
      booking,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in getMealBookingByIdController"
    );
    const isValidationError = error?.message?.includes("Valid mealBookingId");
    const isNotFound = error?.message?.includes("not found");
    const status = isValidationError ? 400 : isNotFound ? 404 : 500;

    return {
      status,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}
