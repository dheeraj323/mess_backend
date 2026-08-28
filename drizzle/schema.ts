import { mysqlTable, mysqlSchema, index, foreignKey, primaryKey, bigint, varchar, json, timestamp, unique, date, text, mysqlEnum, decimal, datetime } from "drizzle-orm/mysql-core"
import { sql } from "drizzle-orm"

export const auditLogTable = mysqlTable("audit_log_table", {
	auditLogId: bigint("audit_log_id", { mode: "number", unsigned: true }).autoincrement().notNull(),
	actorUserId: bigint("actor_user_id", { mode: "number", unsigned: true }).references(() => usersTable.userId, { onDelete: "set null", onUpdate: "cascade" }),
	action: varchar({ length: 255 }).notNull(),
	bookingId: bigint("booking_id", { mode: "number", unsigned: true }).references(() => mealBookingTable.mealBookingId, { onDelete: "set null", onUpdate: "cascade" }),
	ipAddress: varchar("ip_address", { length: 45 }),
	metadata: json(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
},
	(table) => [
		index("idx_audit_actor_user_id").on(table.actorUserId),
		index("idx_audit_booking_id").on(table.bookingId),
		primaryKey({ columns: [table.auditLogId], name: "audit_log_table_audit_log_id" }),
	]);

export const mealBookingTable = mysqlTable("meal_booking_table", {
	mealBookingId: bigint("meal_booking_id", { mode: "number", unsigned: true }).autoincrement().notNull(),
	userId: bigint("user_id", { mode: "number", unsigned: true }).notNull().references(() => usersTable.userId, { onDelete: "restrict", onUpdate: "cascade" }),
	mealId: bigint("meal_id", { mode: "number", unsigned: true }).notNull().references(() => mealSettingsTable.mealId, { onDelete: "restrict", onUpdate: "cascade" }),
	paymentId: bigint("payment_id", { mode: "number", unsigned: true }).references(() => paymentTable.paymentId, { onDelete: "set null", onUpdate: "cascade" }),
	// you can use { mode: 'date' }, if you want to have Date as type for this column
	activeMealDate: date("active_meal_date", { mode: 'string' }).notNull(),
	tokenQr: text("token_qr"),
	tokenHash: varchar("token_hash", { length: 255 }),
	tokenStatus: mysqlEnum("token_status", ['used', 'unused', 'expired']).default('unused').notNull(),
	usedAt: timestamp("used_at", { mode: 'string' }),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
	(table) => [
		index("idx_booking_user_id").on(table.userId),
		index("idx_booking_meal_id").on(table.mealId),
		index("idx_booking_payment_id").on(table.paymentId),
		index("idx_booking_active_date").on(table.activeMealDate),
		index("idx_booking_lookup").on(table.userId, table.mealId, table.activeMealDate),
		primaryKey({ columns: [table.mealBookingId], name: "meal_booking_table_meal_booking_id" }),
		unique("uk_user_meal_date").on(table.userId, table.mealId, table.activeMealDate),
	]);

export const mealSettingsTable = mysqlTable("meal_settings_table", {
	mealId: bigint("meal_id", { mode: "number", unsigned: true }).autoincrement().notNull(),
	mealType: mysqlEnum("meal_type", ['breakfast', 'lunch', 'snacks', 'dinner']).notNull(),
	price: decimal({ precision: 10, scale: 2 }).notNull(),
	mealItems: json("meal_items"),
	bookingStartAt: datetime("booking_start_at", { mode: 'string' }).notNull(),
	bookingEndAt: datetime("booking_end_at", { mode: 'string' }).notNull(),
	mealStartAt: datetime("meal_start_at", { mode: 'string' }).notNull(),
	mealEndAt: datetime("meal_end_at", { mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
	(table) => [
		index("idx_meal_date_type").on(table.mealType),
		primaryKey({ columns: [table.mealId], name: "meal_settings_table_meal_id" }),
	]);

export const paymentTable = mysqlTable("payment_table", {
	paymentId: bigint("payment_id", { mode: "number", unsigned: true }).autoincrement().notNull(),
	userId: bigint("user_id", { mode: "number", unsigned: true }).notNull().references(() => usersTable.userId, { onDelete: "restrict", onUpdate: "cascade" }),
	mealId: bigint("meal_id", { mode: "number", unsigned: true }).notNull().references(() => mealSettingsTable.mealId, { onDelete: "restrict", onUpdate: "cascade" }),
	amount: decimal({ precision: 10, scale: 2 }).notNull(),
	paymentMethod: mysqlEnum("payment_method", ['online', 'cash']).notNull(),
	paymentStatus: mysqlEnum("payment_status", ['pending', 'success', 'failed', 'refunded']).default('pending').notNull(),
	gatewayOrderId: varchar("gateway_order_id", { length: 255 }),
	gatewayPaymentId: varchar("gateway_payment_id", { length: 255 }),
	paymentDate: timestamp("payment_date", { mode: 'string' }).defaultNow(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
	(table) => [
		index("idx_payment_user_id").on(table.userId),
		index("idx_payment_meal_id").on(table.mealId),
		primaryKey({ columns: [table.paymentId], name: "payment_table_payment_id" }),
		unique("uk_payment_gateway_order_id").on(table.gatewayOrderId),
	]);

export const usersTable = mysqlTable("users_table", {
	userId: bigint("user_id", { mode: "number", unsigned: true }).autoincrement().notNull(),
	name: varchar({ length: 255 }).notNull(),
	rollNumber: varchar("roll_number", { length: 50 }),
	authUserId: varchar("auth_user_id", { length: 255 }).notNull(),
	email: varchar({ length: 255 }),
	phoneNumber: varchar("phone_number", { length: 20 }).notNull(),
	photoUrl: text("photo_url"),
	hostel: varchar({ length: 100 }),
	room: varchar({ length: 50 }),
	role: mysqlEnum(['admin', 'staff', 'student']).default('student').notNull(),
	status: mysqlEnum(['active', 'inactive', 'suspended']).default('active').notNull(),
	createdAt: timestamp("created_at", { mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { mode: 'string' }).defaultNow().onUpdateNow().notNull(),
},
	(table) => [
		primaryKey({ columns: [table.userId], name: "users_table_user_id" }),
		unique("uk_users_auth_user_id").on(table.authUserId),
		unique("uk_users_phone_number").on(table.phoneNumber),
		unique("uk_users_roll_number").on(table.rollNumber),
	]);
