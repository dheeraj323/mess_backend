import { eq, and, desc, or } from "drizzle-orm";
import { db } from "../db/index.ts";
import { mealSettingsTable, mealBookingTable, paymentTable } from "../../drizzle/schema.ts";
import logger from "../lib/logger.ts";

export type MealType = "breakfast" | "lunch" | "snacks" | "dinner";

export interface CreateMealSettingInput {
  mealType: MealType;
  price: string | number;
  mealItems?: any;
  bookingStartAt: string;
  bookingEndAt: string;
  mealStartAt: string;
  mealEndAt: string;
}

export interface UpdateMealSettingInput {
  mealType?: MealType;
  price?: string | number;
  mealItems?: any;
  bookingStartAt?: string;
  bookingEndAt?: string;
  mealStartAt?: string;
  mealEndAt?: string;
}

export interface GetMealSettingsQuery {
  mealType?: MealType;
  limit?: number;
  offset?: number;
}

function formatToMySQLDateTime(dateStr: string): string {
  // Parse the input as a local datetime string (from HTML datetime-local input or admin form).
  // We must NOT use toISOString() because that converts to UTC, causing a 5h30m shift
  // when the server or DB is in IST. Instead, extract local date/time parts directly.
  const str = String(dateStr).trim();

  // If it already looks like a bare MySQL datetime ("YYYY-MM-DD HH:mm:ss"), keep it as-is
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(str)) return str;

  // If it looks like "YYYY-MM-DDTHH:mm" or "YYYY-MM-DDTHH:mm:ss" (datetime-local format),
  // just normalise to MySQL format without any timezone conversion
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(str)) {
    const withSeconds = str.length === 16 ? str + ":00" : str.slice(0, 19);
    return withSeconds.replace("T", " ");
  }

  // Fallback: parse and extract local date parts (avoids UTC offset)
  const d = new Date(str);
  if (isNaN(d.getTime())) return str;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

/**
 * Service to create a new meal setting entry.
 */
export async function createMealSettingService(input: CreateMealSettingInput) {
  const {
    mealType,
    price,
    mealItems,
    bookingStartAt,
    bookingEndAt,
    mealStartAt,
    mealEndAt,
  } = input;
  if (
    !mealType ||
    price === undefined ||
    price === null ||
    !bookingStartAt ||
    !bookingEndAt ||
    !mealStartAt ||
    !mealEndAt
  ) {
    throw new Error(
      "Missing required fields: mealType, price, bookingStartAt, bookingEndAt, mealStartAt, mealEndAt are required"
    );
  }

  const validMealTypes: MealType[] = ["breakfast", "lunch", "snacks", "dinner"];
  if (!validMealTypes.includes(mealType)) {
    throw new Error(
      `Invalid mealType. Allowed values: ${validMealTypes.join(", ")}`
    );
  }

  const formattedPrice = String(price);

  const [result] = await db.insert(mealSettingsTable).values({
    mealType,
    price: formattedPrice,
    mealItems: mealItems !== undefined ? mealItems : null,
    bookingStartAt: formatToMySQLDateTime(bookingStartAt),
    bookingEndAt: formatToMySQLDateTime(bookingEndAt),
    mealStartAt: formatToMySQLDateTime(mealStartAt),
    mealEndAt: formatToMySQLDateTime(mealEndAt),
  });

  const insertedId = (result as any).insertId;

  const [newMealSetting] = await db
    .select()
    .from(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, insertedId))
    .limit(1);

  return newMealSetting;
}

/**
 * Service to update an existing meal setting entry by mealId.
 */
export async function updateMealSettingService(
  mealId: number,
  input: UpdateMealSettingInput
) {
  if (!mealId || isNaN(mealId)) {
    throw new Error("Valid mealId is required");
  }


  const updateData: Partial<typeof mealSettingsTable.$inferInsert> = {};

  if (input.mealType !== undefined) {
    const validMealTypes: MealType[] = ["breakfast", "lunch", "snacks", "dinner"];
    if (!validMealTypes.includes(input.mealType)) {
      throw new Error(
        `Invalid mealType. Allowed values: ${validMealTypes.join(", ")}`
      );
    }
    updateData.mealType = input.mealType;
  }



  if (input.price !== undefined && input.price !== null) {
    updateData.price = String(input.price);
  }

  if (input.mealItems !== undefined) {
    updateData.mealItems = input.mealItems;
  }

  if (input.bookingStartAt !== undefined) {
    updateData.bookingStartAt = formatToMySQLDateTime(input.bookingStartAt);
  }

  if (input.bookingEndAt !== undefined) {
    updateData.bookingEndAt = formatToMySQLDateTime(input.bookingEndAt);
  }

  if (input.mealStartAt !== undefined) {
    updateData.mealStartAt = formatToMySQLDateTime(input.mealStartAt);
  }

  if (input.mealEndAt !== undefined) {
    updateData.mealEndAt = formatToMySQLDateTime(input.mealEndAt);
  }


  await db
    .update(mealSettingsTable)
    .set(updateData)
    .where(eq(mealSettingsTable.mealId, mealId));

  const [updatedMealSetting] = await db
    .select()
    .from(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, mealId))
    .limit(1);

  return updatedMealSetting;
}

/**
 * Service to list meal settings with optional filtering.
 */
export async function getMealSettingsService() {

  const conditions = [];

  const records = await db
    .select()
    .from(mealSettingsTable)

  return records;
}

/**
 * Service to get a single meal setting by ID.
 */
export async function getMealSettingByIdService(mealId: number) {
  if (!mealId || isNaN(mealId)) {
    throw new Error("Valid mealId is required");
  }

  const [mealSetting] = await db
    .select()
    .from(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, mealId))
    .limit(1);

  if (!mealSetting) {
    throw new Error(`Meal setting with ID ${mealId} not found`);
  }

  return mealSetting;
}

/**
 * Service to delete a meal setting entry by ID.
 * Rejects deletion if any bookings or payments reference this meal (FK RESTRICT).
 */
export async function deleteMealSettingService(mealId: number) {
  if (!mealId || isNaN(mealId)) {
    throw new Error("Valid mealId is required");
  }

  const [existing] = await db
    .select()
    .from(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, mealId))
    .limit(1);

  if (!existing) {
    throw new Error(`Meal setting with ID ${mealId} not found`);
  }

  // Check for referencing bookings (mealBookingTable has onDelete: "restrict")
  const [referencingBooking] = await db
    .select({ mealBookingId: mealBookingTable.mealBookingId })
    .from(mealBookingTable)
    .where(eq(mealBookingTable.mealId, mealId))
    .limit(1);

  if (referencingBooking) {
    throw new Error(
      `Cannot delete meal setting ${mealId}: existing meal bookings reference it. Remove all bookings for this meal first.`
    );
  }

  // Check for referencing payments (paymentTable has onDelete: "restrict")
  const [referencingPayment] = await db
    .select({ paymentId: paymentTable.paymentId })
    .from(paymentTable)
    .where(eq(paymentTable.mealId, mealId))
    .limit(1);

  if (referencingPayment) {
    throw new Error(
      `Cannot delete meal setting ${mealId}: existing payment records reference it. Remove all payments for this meal first.`
    );
  }

  await db
    .delete(mealSettingsTable)
    .where(eq(mealSettingsTable.mealId, mealId));

  return { message: `Meal setting with ID ${mealId} deleted successfully` };
}
