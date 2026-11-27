import { eq, or, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { usersTable } from "../../drizzle/schema.ts";
import logger from "../lib/logger.ts";

export async function singupUserService({ body }: { body: any }) {
  const phoneNumber = body?.phoneNumber || body?.phone || "";
  const authUserId = body?.authUserId || body?.auth_user_id || "";
  const rollNumber = body?.rollNumber || "";

  // 1. Check if user already exists by authUserId, phoneNumber, or rollNumber
  const lookupConditions = [];
  if (authUserId) {
    lookupConditions.push(eq(usersTable.authUserId, authUserId));
  }
  if (phoneNumber) {
    lookupConditions.push(eq(usersTable.phoneNumber, phoneNumber));
  }
  if (rollNumber) {
    lookupConditions.push(eq(usersTable.rollNumber, rollNumber));
  }

  if (lookupConditions.length === 0) {
    throw new Error("Phone number or authUserId is required");
  }

  const [existingUser] = await db
    .select()
    .from(usersTable)
    .where(lookupConditions.length === 1 ? lookupConditions[0] : or(...lookupConditions))
    .limit(1);

  const now = new Date().toISOString();

  if (existingUser) {
    // If user exists: update last updated time in DB (and sync authUserId if changed)
    const updateFields: Record<string, any> = {
      updatedAt: sql`CURRENT_TIMESTAMP`,
    };
    if (authUserId && existingUser.authUserId !== authUserId) {
      updateFields.authUserId = authUserId;
    }

    await db
      .update(usersTable)
      .set(updateFields)
      .where(eq(usersTable.userId, existingUser.userId));

    logger.info(`User exists in database, ${existingUser.name || body?.name} just updated entry`);
    return {
      ...existingUser,
      ...(authUserId ? { authUserId } : {}),
      updatedAt: now,
    };
  }

  if (!phoneNumber) {
    throw new Error("Phone number is required");
  }

  // If user does not exist: create an entry in table with role as student
  const newUserPayload = {
    name: body?.name || phoneNumber,
    authUserId: authUserId || phoneNumber,
    phoneNumber: phoneNumber,
    email: body?.email || null,
    rollNumber: rollNumber || null,
    photoUrl: body?.photoUrl || null,
    hostel: body?.hostel || null,
    room: body?.room || null,
    role: "student" as const,
    status: "active" as const,
  };

  const insertResult = await db.insert(usersTable).values(newUserPayload).$returningId();
  const userId = (insertResult as any)?.[0]?.userId ?? null;
  return {
    userId,
    ...newUserPayload,
    createdAt: now,
    updatedAt: now,
  };
}


