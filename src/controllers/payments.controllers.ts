import * as paymentService from "../services/payments.services.ts";
import logger from "../lib/logger.ts";

export async function createPaymentOrderController({ body }: { body: any }) {
  try {
    const result = await paymentService.createRazorpayOrderService({
      userId: body?.userId,
      mealId: body?.mealId,
      expectedPrice: body?.expectedPrice ?? body?.amount,
    });

    return {
      status: 200,
      success: true,
      data: result,
    };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in createPaymentOrderController");
    const isAlreadyBooked = error?.message === "Meal already booked." || error?.isAlreadyBooked;
    const isClientError =
      isAlreadyBooked ||
      error?.message?.includes("Price mismatch") ||
      error?.message?.includes("Booking window") ||
      error?.message?.includes("does not exist") ||
      error?.message?.includes("not found");

    return {
      status: isClientError ? 400 : 500,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}

export async function verifyPaymentController({ body }: { body: any }) {
  try {
    const result = await paymentService.verifyAndProcessPaymentService({
      userId: body?.userId,
      mealId: body?.mealId,
      gatewayOrderId: body?.gatewayOrderId || body?.razorpay_order_id,
      gatewayPaymentId: body?.gatewayPaymentId || body?.razorpay_payment_id,
      razorpaySignature: body?.razorpaySignature || body?.razorpay_signature,
      expectedPrice: body?.expectedPrice ?? body?.amount,
    });

    return {
      status: 200,
      ...result,
    };
  } catch (error: any) {
    logger.error({ error: error?.message }, "Error in verifyPaymentController");
    const isClientError =
      error?.message?.includes("Price mismatch") ||
      error?.message?.includes("does not exist") ||
      error?.message?.includes("not found") ||
      error?.message?.includes("verification failed");

    return {
      status: isClientError ? 400 : 500,
      success: false,
      message: error?.message || "Internal Server Error",
    };
  }
}
