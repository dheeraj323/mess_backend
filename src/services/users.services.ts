import { eq, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { usersTable } from "../../drizzle/schema.ts";
import logger from "../lib/logger.ts";

export async function singupUserService({ body }: { body: any }) {

  const phoneNumber = body?.phoneNumber || body?.phone;

  if (!phoneNumber) {
    throw new Error("Phone number is required");
  }

  // 1. Check if user exists by phone number
  const [existingUser] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.phoneNumber, phoneNumber))
    .limit(1);

  const now = new Date().toISOString();

  if (existingUser) {
    // If user exists: update last updated time in DB
    await db
      .update(usersTable)
      .set({
        updatedAt: sql`CURRENT_TIMESTAMP`,
      })
      .where(eq(usersTable.phoneNumber, phoneNumber));
    logger.info(`User exist in database , ${body?.name} just updatd his entry`)
    // Return existing user details with updated timestamp without extra SELECT
    return {
      ...existingUser,
      updatedAt: now,
    };
  } else {
    // If user does not exist: create an entry in table with role as student
    const newUserPayload = {
      name: body?.name || phoneNumber,
      authUserId: body?.authUserId || body?.auth_user_id || phoneNumber,
      phoneNumber: phoneNumber,
      email: body?.email || null,
      rollNumber: body?.rollNumber || null,
      photoUrl: body?.photoUrl || null,
      hostel: body?.hostel || null,
      room: body?.room || null,
      role: "student" as const,
      status: "active" as const,
    };

    const [insertResult] = await db.insert(usersTable).values(newUserPayload);
    // Return newly created user object using insertId without extra SELECT
    return {
      userId: insertResult.insertId,
      ...newUserPayload,
      createdAt: now,
      updatedAt: now,
    };
  }
}


