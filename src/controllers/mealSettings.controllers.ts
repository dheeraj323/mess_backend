import * as mealSettingsService from "../services/mealSettings.services.ts";
import logger from "../lib/logger.ts";

export async function createMealSettingController({ body }: { body: any }) {
  try {
    const result = await mealSettingsService.createMealSettingService({
      mealType: body?.mealType,
      price: body?.price,
      mealItems: body?.mealItems,
      bookingStartAt: body?.bookingStartAt,
      bookingEndAt: body?.bookingEndAt,
      mealStartAt: body?.mealStartAt,
      mealEndAt: body?.mealEndAt,
    });

    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in createMealSettingController"
    );
    const isValidationError =
      error?.message?.includes("Missing required fields") ||
      error?.message?.includes("Invalid mealType");
    return {
      status: isValidationError ? 400 : 500,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function updateMealSettingController({
  mealId,
  body,
}: {
  mealId: number;
  body: any;
}) {
  try {
    const result = await mealSettingsService.updateMealSettingService(
      mealId,
      body
    );

    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in updateMealSettingController"
    );
    const isNotFound = error?.message?.includes("not found");
    const isValidationError =
      error?.message?.includes("Valid mealId") ||
      error?.message?.includes("Invalid mealType");
    const status = isNotFound ? 404 : isValidationError ? 400 : 500;

    return {
      status,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function getMealSettingsController() {
  try {
    const result = await mealSettingsService.getMealSettingsService();
    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in getMealSettingsController"
    );
    return {
      status: 500,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function getMealSettingByIdController({
  mealId,
}: {
  mealId: number;
}) {
  try {
    const result = await mealSettingsService.getMealSettingByIdService(mealId);

    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in getMealSettingByIdController"
    );
    const isNotFound = error?.message?.includes("not found");
    return {
      status: isNotFound ? 404 : 500,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function deleteMealSettingController({
  mealId,
}: {
  mealId: number;
}) {
  try {
    const result = await mealSettingsService.deleteMealSettingService(mealId);

    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error(
      { error: error?.message },
      "Error in deleteMealSettingController"
    );
    const isNotFound = error?.message?.includes("not found");
    const isValidationError = error?.message?.includes("Valid mealId");
    const isConflict = error?.message?.includes("Cannot delete meal setting");
    const status = isNotFound ? 404 : isValidationError ? 400 : isConflict ? 409 : 500;

    return {
      status,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}
