import { eq, and, desc } from "drizzle-orm";
import { db } from "../db/index.ts";
import { mealSettingsTable } from "../../drizzle/schema.ts";
import logger from "../lib/logger.ts";

export type MealType = "breakfast" | "lunch" | "snacks" | "dinner";

export interface CreateMealSettingInput {
  mealType: MealType;
  mealDate: string;
  price: string | number;
  mealItems?: any;
  bookingStartAt: string;
  bookingEndAt: string;
  mealStartAt: string;
  mealEndAt: string;
}

export interface UpdateMealSettingInput {
  mealType?: MealType;
  mealDate?: string;
  price?: string | number;
  mealItems?: any;
  bookingStartAt?: string;
  bookingEndAt?: string;
  mealStartAt?: string;
  mealEndAt?: string;
}

export interface GetMealSettingsQuery {
  mealDate?: string;
  mealType?: MealType;
  limit?: number;
  offset?: number;
}

/**
 * Service to create a new meal setting entry.
 */
export async function createMealSettingService(input: CreateMealSettingInput) {
  const {
    mealType,
    mealDate,
    price,
    mealItems,
    bookingStartAt,
    bookingEndAt,
    mealStartAt,
    mealEndAt,
  } = input;

  if (
    !mealType ||
    !mealDate ||
    price === undefined ||
    price === null ||
    !bookingStartAt ||
    !bookingEndAt ||
    !mealStartAt ||
    !mealEndAt
  ) {
    throw new Error(
      "Missing required fields: mealType, mealDate, price, bookingStartAt, bookingEndAt, mealStartAt, mealEndAt are required"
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
    mealDate,
    price: formattedPrice,
    mealItems: mealItems !== undefined ? mealItems : null,
    bookingStartAt,
    bookingEndAt,
    mealStartAt,
    mealEndAt,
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

  if (input.mealDate !== undefined) {
    updateData.mealDate = input.mealDate;
  }

  if (input.price !== undefined && input.price !== null) {
    updateData.price = String(input.price);
  }

  if (input.mealItems !== undefined) {
    updateData.mealItems = input.mealItems;
  }

  if (input.bookingStartAt !== undefined) {
    updateData.bookingStartAt = input.bookingStartAt;
  }

  if (input.bookingEndAt !== undefined) {
    updateData.bookingEndAt = input.bookingEndAt;
  }

  if (input.mealStartAt !== undefined) {
    updateData.mealStartAt = input.mealStartAt;
  }

  if (input.mealEndAt !== undefined) {
    updateData.mealEndAt = input.mealEndAt;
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
