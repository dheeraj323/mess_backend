import { eq, or, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import { usersTable } from "../../drizzle/schema.ts";
import logger from "../lib/logger.ts";

export async function singupUserService({ body }: { body: any }) {
  const phoneNumber = body?.phoneNumber || body?.phone || "";
  const authUserId = body?.authUserId || body?.auth_user_id || "";
  const rollNumber = body?.rollNumber || "";
  const email = body?.email || null;
  const name = body?.name || "";
  const photoUrl = body?.photoUrl || null;
  const hostel = body?.hostel || null;
  const room = body?.room || body?.roomNumber || null;

  // Require at least authUserId to identify the user
  if (!authUserId) {
    throw new Error("authUserId is required");
  }

  // 1. Look up existing user by authUserId first (most reliable), then by rollNumber/phone
  const lookupConditions: ReturnType<typeof eq>[] = [
    eq(usersTable.authUserId, authUserId),
  ];
  if (rollNumber) {
    lookupConditions.push(eq(usersTable.rollNumber, rollNumber));
  }
  if (phoneNumber) {
    lookupConditions.push(eq(usersTable.phoneNumber, phoneNumber));
  }

  const [existingUser] = await db
    .select()
    .from(usersTable)
    .where(lookupConditions.length === 1 ? lookupConditions[0] : or(...lookupConditions))
    .limit(1);

  const now = new Date().toISOString();

  if (existingUser) {
    // User exists: do a full profile sync so name/email/phone/photo/room stay up to date
    const updateFields: Record<string, any> = {
      updatedAt: sql`CURRENT_TIMESTAMP`,
    };
    // Always sync authUserId in case it changed (e.g. account migration)
    if (authUserId && existingUser.authUserId !== authUserId) {
      updateFields.authUserId = authUserId;
    }
    if (name && existingUser.name !== name) updateFields.name = name;
    if (email && existingUser.email !== email) updateFields.email = email;
    if (photoUrl && existingUser.photoUrl !== photoUrl) updateFields.photoUrl = photoUrl;
    if (phoneNumber && existingUser.phoneNumber !== phoneNumber) updateFields.phoneNumber = phoneNumber;
    if (rollNumber && existingUser.rollNumber !== rollNumber) updateFields.rollNumber = rollNumber;
    if (hostel && existingUser.hostel !== hostel) updateFields.hostel = hostel;
    if (room && existingUser.room !== room) updateFields.room = room;

    await db
      .update(usersTable)
      .set(updateFields)
      .where(eq(usersTable.userId, existingUser.userId));

    logger.info(`User exists in database, synced profile for ${existingUser.name || name}`);
    return {
      ...existingUser,
      ...updateFields,
      updatedAt: now,
    };
  }

  // 2. New user — create entry. Phone can be empty for SSO-only sign-ups; use a placeholder.
  const effectivePhone = phoneNumber || `clerk_${authUserId}`;

  const newUserPayload = {
    name: name || effectivePhone,
    authUserId,
    phoneNumber: effectivePhone,
    email,
    rollNumber: rollNumber || null,
    photoUrl,
    hostel,
    room,
    role: "student" as const,
    status: "active" as const,
  };

  const insertResult = await db.insert(usersTable).values(newUserPayload).$returningId();
  const userId = (insertResult as any)?.[0]?.userId ?? null;

  logger.info(`New user created in database: ${newUserPayload.name} (authUserId: ${authUserId})`);
  return {
    userId,
    ...newUserPayload,
    createdAt: now,
    updatedAt: now,
  };
}

