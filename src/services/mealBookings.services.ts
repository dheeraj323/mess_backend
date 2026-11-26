import { eq, and } from "drizzle-orm";
import { db } from "../db/index.ts";
import { mealBookingTable, usersTable, mealSettingsTable, paymentTable } from "../../drizzle/schema.ts";

export interface GetMealBookingStatusInput {
  userId: number;
  mealId: number;
  mealDate: string;
}

export async function getMealBookingStatusService({
  userId,
  mealId,
  mealDate,
}: GetMealBookingStatusInput) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  if (!mealId || isNaN(mealId) || mealId <= 0) {
    throw new Error("Valid mealId is required");
  }

  if (!mealDate || typeof mealDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.exec(mealDate)) {
    throw new Error("Valid mealDate is required in YYYY-MM-DD format");
  }

  const parts = mealDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some((p) => isNaN(p))) {
    throw new Error("Invalid mealDate value");
  }
  const [year, month, day] = parts as [number, number, number];
  const dateObj = new Date(year, month - 1, day);
  if (
    dateObj.getFullYear() !== year ||
    dateObj.getMonth() !== month - 1 ||
    dateObj.getDate() !== day
  ) {
    throw new Error("Invalid mealDate value");
  }

  // Validate userId exists
  const [userExists] = await db
    .select({ userId: usersTable.userId })
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);

  if (!userExists) {
    throw new Error(`User with ID ${userId} not found`);
  }

  // Validate mealId exists
  const [mealExists] = await db
    .select({ mealId: mealSettingsTable.mealId })
    .from(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, mealId))
    .limit(1);

  if (!mealExists) {
    throw new Error(`Meal setting with ID ${mealId} not found`);
  }

  // Query meal_booking_table
  const [booking] = await db
    .select({
      mealBookingId: mealBookingTable.mealBookingId,
      mealId: mealBookingTable.mealId,
      userId: mealBookingTable.userId,
      activeMealDate: mealBookingTable.activeMealDate,
      tokenStatus: mealBookingTable.tokenStatus,
      paymentId: mealBookingTable.paymentId,
      createdAt: mealBookingTable.createdAt,
    })
    .from(mealBookingTable)
    .where(
      and(
        eq(mealBookingTable.userId, userId),
        eq(mealBookingTable.mealId, mealId),
        eq(mealBookingTable.activeMealDate, mealDate)
      )
    )
    .limit(1);

  if (!booking) {
    return {
      isBooked: false,
    };
  }

  return {
    isBooked: true,
    booking: {
      mealBookingId: booking.mealBookingId,
      mealId: booking.mealId,
      userId: booking.userId,
      activeMealDate: booking.activeMealDate,
      tokenStatus: booking.tokenStatus,
      paymentId: booking.paymentId,
      createdAt: booking.createdAt,
    },
  };
}

export async function getMealBookingByIdService(mealBookingId: number) {
  if (!mealBookingId || isNaN(mealBookingId) || mealBookingId <= 0) {
    throw new Error("Valid mealBookingId is required");
  }

  const [row] = await db
    .select({
      mealBookingId: mealBookingTable.mealBookingId,
      mealId: mealBookingTable.mealId,
      userId: mealBookingTable.userId,
      activeMealDate: mealBookingTable.activeMealDate,
      tokenStatus: mealBookingTable.tokenStatus,
      tokenHash: mealBookingTable.tokenHash,
      tokenQr: mealBookingTable.tokenQr,
      paymentId: mealBookingTable.paymentId,
      createdAt: mealBookingTable.createdAt,
      mealType: mealSettingsTable.mealType,
      price: mealSettingsTable.price,
      paymentStatus: paymentTable.paymentStatus,
      amountPaid: paymentTable.amount,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
    .where(eq(mealBookingTable.mealBookingId, mealBookingId))
    .limit(1);

  if (!row) {
    throw new Error(`Meal booking with ID ${mealBookingId} not found`);
  }

  const displayStatus =
    row.tokenStatus === "used"
      ? "Consumed"
      : row.tokenStatus === "expired"
        ? "Expired"
        : "Booked";

  return {
    mealBookingId: row.mealBookingId,
    bookingId: row.mealBookingId,
    bookingRef: `BK-${row.mealBookingId}`,
    mealId: row.mealId,
    userId: row.userId,
    mealType: row.mealType,
    mealDate: row.activeMealDate,
    activeMealDate: row.activeMealDate,
    tokenStatus: row.tokenStatus,
    status: displayStatus,
    qrToken: row.tokenHash || "",
    tokenHash: row.tokenHash,
    tokenQr: row.tokenQr,
    amountPaid: row.amountPaid || row.price || "0.00",
    paymentId: row.paymentId,
    paymentStatus: row.paymentStatus === "success" ? "Completed (Paid via Gateway)" : row.paymentStatus || "Completed",
    bookedAt: row.createdAt,
    createdAt: row.createdAt,
  };
}
