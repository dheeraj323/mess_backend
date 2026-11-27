import { eq, and, sql, like, desc } from "drizzle-orm";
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

export async function getActiveBookingsForUserService(userId: number) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  // today's date in YYYY-MM-DD
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  const rows = await db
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
      mealStartAt: mealSettingsTable.mealStartAt,
      mealEndAt: mealSettingsTable.mealEndAt,
      price: mealSettingsTable.price,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .where(
      and(
        eq(mealBookingTable.userId, userId),
        eq(mealBookingTable.activeMealDate, todayStr)
      )
    );

  return rows.map((row) => ({
    mealBookingId: row.mealBookingId,
    bookingRef: `BK-${row.mealBookingId}`,
    mealId: row.mealId,
    userId: row.userId,
    activeMealDate: row.activeMealDate,
    tokenStatus: row.tokenStatus,
    tokenHash: row.tokenHash,
    mealType: row.mealType,
    mealStartAt: row.mealStartAt,
    mealEndAt: row.mealEndAt,
    price: row.price,
    createdAt: row.createdAt,
  }));
}

/**
 * Service to get all historical bookings for a specific user
 */
export async function getUserBookingHistoryService(userId: number) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  const rows = await db
    .select({
      mealBookingId: mealBookingTable.mealBookingId,
      mealId: mealBookingTable.mealId,
      userId: mealBookingTable.userId,
      activeMealDate: mealBookingTable.activeMealDate,
      tokenStatus: mealBookingTable.tokenStatus,
      tokenHash: mealBookingTable.tokenHash,
      createdAt: mealBookingTable.createdAt,
      usedAt: mealBookingTable.usedAt,
      mealType: mealSettingsTable.mealType,
      mealStartAt: mealSettingsTable.mealStartAt,
      mealEndAt: mealSettingsTable.mealEndAt,
      price: mealSettingsTable.price,
      amountPaid: paymentTable.amount,
      paymentStatus: paymentTable.paymentStatus,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
    .where(eq(mealBookingTable.userId, userId))
    .orderBy(desc(mealBookingTable.createdAt));

  return rows.map((row) => {
    const displayStatus =
      row.tokenStatus === "used"
        ? "Consumed"
        : row.tokenStatus === "expired"
          ? "Expired"
          : "Booked";

    const rawType = row.mealType || "Meal";
    const formattedType =
      rawType.charAt(0).toUpperCase() + rawType.slice(1).toLowerCase();

    return {
      id: String(row.mealBookingId),
      mealBookingId: row.mealBookingId,
      bookingRef: `BK-${row.mealBookingId}`,
      mealId: row.mealId,
      userId: row.userId,
      mealType: formattedType,
      date: row.activeMealDate,
      activeMealDate: row.activeMealDate,
      status: displayStatus,
      tokenStatus: row.tokenStatus,
      tokenHash: row.tokenHash,
      amountPaid: row.amountPaid || row.price || "0.00",
      paymentStatus: row.paymentStatus || "success",
      bookedAt: row.createdAt,
      createdAt: row.createdAt,
    };
  });
}

export async function verifyTokenService(tokenHash: string) {
  if (!tokenHash || typeof tokenHash !== "string" || tokenHash.trim().length === 0) {
    throw new Error("Valid tokenHash is required");
  }

  const cleanHash = tokenHash.trim().replace(/[-\s]/g, "");

  // today's date
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  const todayStr = `${yyyy}-${mm}-${dd}`;

  // Support short codes (≤10 chars): match tokenHash prefix.
  // Full hash (64 hex chars): exact match.
  const isShortCode = cleanHash.length <= 10;

  let row: any;

  if (isShortCode) {
    const prefix = cleanHash.toLowerCase();
    const [matchedRow] = await db
      .select({
        mealBookingId: mealBookingTable.mealBookingId,
        mealId: mealBookingTable.mealId,
        userId: mealBookingTable.userId,
        activeMealDate: mealBookingTable.activeMealDate,
        tokenStatus: mealBookingTable.tokenStatus,
        tokenHash: mealBookingTable.tokenHash,
        usedAt: mealBookingTable.usedAt,
        paymentId: mealBookingTable.paymentId,
        createdAt: mealBookingTable.createdAt,
        mealType: mealSettingsTable.mealType,
        mealStartAt: mealSettingsTable.mealStartAt,
        mealEndAt: mealSettingsTable.mealEndAt,
        paymentStatus: paymentTable.paymentStatus,
        userName: usersTable.name,
        rollNumber: usersTable.rollNumber,
        phoneNumber: usersTable.phoneNumber,
      })
      .from(mealBookingTable)
      .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
      .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
      .leftJoin(usersTable, eq(mealBookingTable.userId, usersTable.userId))
      .where(like(mealBookingTable.tokenHash, `${prefix}%`))
      .limit(1);
    row = matchedRow;
  } else {
    const [exactRow] = await db
      .select({
        mealBookingId: mealBookingTable.mealBookingId,
        mealId: mealBookingTable.mealId,
        userId: mealBookingTable.userId,
        activeMealDate: mealBookingTable.activeMealDate,
        tokenStatus: mealBookingTable.tokenStatus,
        tokenHash: mealBookingTable.tokenHash,
        usedAt: mealBookingTable.usedAt,
        paymentId: mealBookingTable.paymentId,
        createdAt: mealBookingTable.createdAt,
        mealType: mealSettingsTable.mealType,
        mealStartAt: mealSettingsTable.mealStartAt,
        mealEndAt: mealSettingsTable.mealEndAt,
        paymentStatus: paymentTable.paymentStatus,
        userName: usersTable.name,
        rollNumber: usersTable.rollNumber,
        phoneNumber: usersTable.phoneNumber,
      })
      .from(mealBookingTable)
      .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
      .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
      .leftJoin(usersTable, eq(mealBookingTable.userId, usersTable.userId))
      .where(eq(mealBookingTable.tokenHash, cleanHash))
      .limit(1);
    row = exactRow;
  }

  if (!row) {
    return { valid: false, reason: "invalid_token" as const };
  }

  if (row.tokenStatus === "used") {
    return {
      valid: false,
      reason: "already_used" as const,
      usedAt: row.usedAt,
    };
  }

  if (row.tokenStatus === "expired") {
    return { valid: false, reason: "expired" as const };
  }

  if (row.activeMealDate !== todayStr) {
    return { valid: false, reason: "wrong_date" as const };
  }

  if (row.paymentStatus !== "success") {
    return { valid: false, reason: "payment_unsuccessful" as const };
  }

  // Mark as used
  await db
    .update(mealBookingTable)
    .set({ tokenStatus: "used", usedAt: sql`NOW()` })
    .where(eq(mealBookingTable.mealBookingId, row.mealBookingId));

  return {
    valid: true,
    booking: {
      mealBookingId: row.mealBookingId,
      bookingRef: `BK-${row.mealBookingId}`,
      mealType: row.mealType,
      mealStartAt: row.mealStartAt,
      mealEndAt: row.mealEndAt,
      activeMealDate: row.activeMealDate,
      tokenStatus: "used" as const,
    },
    student: {
      userId: row.userId,
      name: row.userName,
      rollNumber: row.rollNumber,
      phoneNumber: row.phoneNumber,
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
