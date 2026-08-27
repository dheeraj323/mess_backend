import { relations } from "drizzle-orm/relations";
import { mealBookingTable, auditLogTable, usersTable, mealSettingsTable, paymentTable } from "./schema.ts";

export const auditLogTableRelations = relations(auditLogTable, ({one}) => ({
	mealBookingTable: one(mealBookingTable, {
		fields: [auditLogTable.bookingId],
		references: [mealBookingTable.mealBookingId]
	}),
	usersTable: one(usersTable, {
		fields: [auditLogTable.actorUserId],
		references: [usersTable.userId]
	}),
}));

export const mealBookingTableRelations = relations(mealBookingTable, ({one, many}) => ({
	auditLogTables: many(auditLogTable),
	mealSettingsTable: one(mealSettingsTable, {
		fields: [mealBookingTable.mealId],
		references: [mealSettingsTable.mealId]
	}),
	paymentTable: one(paymentTable, {
		fields: [mealBookingTable.paymentId],
		references: [paymentTable.paymentId]
	}),
	usersTable: one(usersTable, {
		fields: [mealBookingTable.userId],
		references: [usersTable.userId]
	}),
}));

export const usersTableRelations = relations(usersTable, ({many}) => ({
	auditLogTables: many(auditLogTable),
	mealBookingTables: many(mealBookingTable),
	paymentTables: many(paymentTable),
}));

export const mealSettingsTableRelations = relations(mealSettingsTable, ({many}) => ({
	mealBookingTables: many(mealBookingTable),
	paymentTables: many(paymentTable),
}));

export const paymentTableRelations = relations(paymentTable, ({one, many}) => ({
	mealBookingTables: many(mealBookingTable),
	mealSettingsTable: one(mealSettingsTable, {
		fields: [paymentTable.mealId],
		references: [mealSettingsTable.mealId]
	}),
	usersTable: one(usersTable, {
		fields: [paymentTable.userId],
		references: [usersTable.userId]
	}),
}));