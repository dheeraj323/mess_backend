import { eq, and, or, like, desc, sql } from "drizzle-orm";
import { db } from "../db/index.ts";
import {
  usersTable,
  mealBookingTable,
  mealSettingsTable,
  paymentTable,
} from "../../drizzle/schema.ts";

// ─────────────────────────────────────────────
// Admin: Get all bookings (with student + meal info)
// ─────────────────────────────────────────────
export async function getAdminBookingsService({
  search,
  mealType,
  tokenStatus,
  date,
}: {
  search: string;
  mealType: string;
  tokenStatus: string;
  date: string;
}) {
  const rows = await db
    .select({
      bookingId: mealBookingTable.mealBookingId,
      userId: mealBookingTable.userId,
      mealId: mealBookingTable.mealId,
      activeMealDate: mealBookingTable.activeMealDate,
      tokenStatus: mealBookingTable.tokenStatus,
      tokenHash: mealBookingTable.tokenHash,
      usedAt: mealBookingTable.usedAt,
      createdAt: mealBookingTable.createdAt,
      // student
      studentName: usersTable.name,
      rollNumber: usersTable.rollNumber,
      hostel: usersTable.hostel,
      room: usersTable.room,
      studentEmail: usersTable.email,
      // meal
      mealType: mealSettingsTable.mealType,
      price: mealSettingsTable.price,
      // payment
      paymentStatus: paymentTable.paymentStatus,
      amountPaid: paymentTable.amount,
      paymentMethod: paymentTable.paymentMethod,
      gatewayPaymentId: paymentTable.gatewayPaymentId,
    })
    .from(mealBookingTable)
    .leftJoin(usersTable, eq(mealBookingTable.userId, usersTable.userId))
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
    .orderBy(desc(mealBookingTable.createdAt));

  return rows
    .filter((row) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        (row.studentName || "").toLowerCase().includes(searchLower) ||
        (row.rollNumber || "").toLowerCase().includes(searchLower) ||
        `bk-${row.bookingId}`.toLowerCase().includes(searchLower);
      const matchesMeal = !mealType || mealType === "ALL" || row.mealType === mealType.toLowerCase();
      const matchesStatus =
        !tokenStatus ||
        tokenStatus === "ALL" ||
        row.tokenStatus === tokenStatus.toLowerCase() ||
        (tokenStatus === "Booked" && row.tokenStatus === "unused") ||
        (tokenStatus === "Consumed" && row.tokenStatus === "used") ||
        (tokenStatus === "Expired" && row.tokenStatus === "expired");
      const matchesDate = !date || row.activeMealDate === date;
      return matchesSearch && matchesMeal && matchesStatus && matchesDate;
    })
    .map((row) => ({
      id: `bk_${row.bookingId}`,
      bookingRef: `BK-${String(row.activeMealDate).replace(/-/g, "")}-${row.bookingId}`,
      studentId: `usr_${row.userId}`,
      studentName: row.studentName || "Unknown",
      rollNumber: row.rollNumber || "N/A",
      hostel: row.hostel || "N/A",
      room: row.room || "N/A",
      roomNumber: row.room || "N/A",
      studentEmail: row.studentEmail || "",
      mealId: row.mealId,
      mealType: row.mealType
        ? row.mealType.charAt(0).toUpperCase() + row.mealType.slice(1)
        : "Unknown",
      date: row.activeMealDate,
      status:
        row.tokenStatus === "used"
          ? "Consumed"
          : row.tokenStatus === "expired"
            ? "Expired"
            : "Booked",
      tokenStatus: row.tokenStatus,
      qrToken: row.tokenHash || "",
      amountPaid: row.amountPaid || row.price || "0",
      paymentStatus: row.paymentStatus || "pending",
      paymentMethod: row.paymentMethod || "online",
      bookedAt: row.createdAt,
      usedAt: row.usedAt,
    }));
}

// ─────────────────────────────────────────────
// Admin: Get all students
// ─────────────────────────────────────────────
export async function getAdminStudentsService({
  search,
  hostel,
  status,
}: {
  search: string;
  hostel: string;
  status: string;
}) {
  const rows = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.role, "student"))
    .orderBy(desc(usersTable.createdAt));

  return rows
    .filter((row) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        (row.name || "").toLowerCase().includes(searchLower) ||
        (row.rollNumber || "").toLowerCase().includes(searchLower) ||
        (row.email || "").toLowerCase().includes(searchLower);
      const matchesHostel = !hostel || hostel === "ALL" || row.hostel === hostel;
      const matchesStatus =
        !status || status === "ALL" || row.status === status.toLowerCase();
      return matchesSearch && matchesHostel && matchesStatus;
    })
    .map((row) => ({
      id: String(row.userId),
      userId: row.userId,
      rollNumber: row.rollNumber || "N/A",
      name: row.name,
      email: row.email || "",
      phone: row.phoneNumber || "",
      hostel: row.hostel || "N/A",
      roomNumber: row.room || "N/A",
      mealPlan: "Standard",
      avatarUrl: row.photoUrl || "",
      status:
        row.status === "active"
          ? "Active"
          : row.status === "suspended"
            ? "Suspended"
            : "Inactive",
      joinedDate: row.createdAt ? row.createdAt.slice(0, 10) : "",
    }));
}

// ─────────────────────────────────────────────
// Admin: Get student by userId (with bookings/payments/tokens)
// ─────────────────────────────────────────────
export async function getAdminStudentByIdService(userId: number) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);

  if (!user) {
    throw new Error(`Student with ID ${userId} not found`);
  }

  // Bookings
  const bookings = await db
    .select({
      bookingId: mealBookingTable.mealBookingId,
      activeMealDate: mealBookingTable.activeMealDate,
      tokenStatus: mealBookingTable.tokenStatus,
      tokenHash: mealBookingTable.tokenHash,
      createdAt: mealBookingTable.createdAt,
      usedAt: mealBookingTable.usedAt,
      mealType: mealSettingsTable.mealType,
      price: mealSettingsTable.price,
      amountPaid: paymentTable.amount,
      paymentStatus: paymentTable.paymentStatus,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .leftJoin(paymentTable, eq(mealBookingTable.paymentId, paymentTable.paymentId))
    .where(eq(mealBookingTable.userId, userId))
    .orderBy(desc(mealBookingTable.createdAt));

  // Payments
  const payments = await db
    .select()
    .from(paymentTable)
    .where(eq(paymentTable.userId, userId))
    .orderBy(desc(paymentTable.createdAt));

  // Token scans (used meals = scanned at)
  const tokenScans = bookings
    .filter((b) => b.tokenStatus === "used")
    .map((b) => ({
      id: `scan_${b.bookingId}`,
      tokenCode: b.tokenHash || `QR-${b.bookingId}`,
      mealType: b.mealType
        ? b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1)
        : "Unknown",
      scannedAt: b.usedAt || b.activeMealDate || "",
      status: "Success",
    }));

  return {
    student: {
      id: String(user.userId),
      userId: user.userId,
      rollNumber: user.rollNumber || "N/A",
      name: user.name,
      email: user.email || "",
      phone: user.phoneNumber || "",
      hostel: user.hostel || "N/A",
      roomNumber: user.room || "N/A",
      mealPlan: "Standard",
      avatarUrl: user.photoUrl || "",
      status:
        user.status === "active"
          ? "Active"
          : user.status === "suspended"
            ? "Suspended"
            : "Inactive",
      joinedDate: user.createdAt ? user.createdAt.slice(0, 10) : "",
    },
    bookings: bookings.map((b) => ({
      id: `bk_${b.bookingId}`,
      bookingRef: `BK-${String(b.activeMealDate).replace(/-/g, "")}-${b.bookingId}`,
      mealType: b.mealType
        ? b.mealType.charAt(0).toUpperCase() + b.mealType.slice(1)
        : "Unknown",
      date: b.activeMealDate,
      status:
        b.tokenStatus === "used"
          ? "Consumed"
          : b.tokenStatus === "expired"
            ? "Expired"
            : "Booked",
      amountPaid: b.amountPaid || b.price || "0",
    })),
    payments: payments.map((p) => ({
      id: `pay_${p.paymentId}`,
      transactionId: p.gatewayPaymentId || `TXN-${p.paymentId}`,
      purpose: "Meal Booking",
      timestamp: p.paymentDate || p.createdAt || "",
      amount: p.amount,
      paymentMethod: p.paymentMethod === "online" ? "Online Gateway" : "Cash",
      status:
        p.paymentStatus === "success"
          ? "Completed"
          : p.paymentStatus === "pending"
            ? "Pending"
            : p.paymentStatus === "failed"
              ? "Failed"
              : "Refunded",
    })),
    tokenAttempts: tokenScans,
  };
}

// ─────────────────────────────────────────────
// Admin: Update student account status
// ─────────────────────────────────────────────
export async function updateStudentStatusService(userId: number, status: string) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  const validStatuses = ["active", "inactive", "suspended"];
  const normalizedStatus = status.toLowerCase();
  if (!validStatuses.includes(normalizedStatus)) {
    throw new Error(`Invalid status. Allowed: ${validStatuses.join(", ")}`);
  }

  const [existing] = await db
    .select({ userId: usersTable.userId })
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);

  if (!existing) {
    throw new Error(`User with ID ${userId} not found`);
  }

  await db
    .update(usersTable)
    .set({ status: normalizedStatus as "active" | "inactive" | "suspended" })
    .where(eq(usersTable.userId, userId));

  return { userId, status: normalizedStatus };
}

// ─────────────────────────────────────────────
// Admin: Update student profile details (hostel, room, rollNumber, name, email)
// ─────────────────────────────────────────────
export async function updateAdminStudentProfileService({
  userId,
  hostel,
  room,
  rollNumber,
  name,
  email,
}: {
  userId: number;
  hostel?: string;
  room?: string;
  rollNumber?: string;
  name?: string;
  email?: string;
}) {
  if (!userId || isNaN(userId) || userId <= 0) {
    throw new Error("Valid userId is required");
  }

  const [existing] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.userId, userId))
    .limit(1);

  if (!existing) {
    throw new Error(`Student with ID ${userId} not found`);
  }

  const updateFields: Record<string, any> = {
    updatedAt: sql`CURRENT_TIMESTAMP`,
  };
  if (hostel !== undefined) updateFields.hostel = hostel || null;
  if (room !== undefined) updateFields.room = room || null;
  if (rollNumber !== undefined && rollNumber) updateFields.rollNumber = rollNumber;
  if (name !== undefined && name) updateFields.name = name;
  if (email !== undefined) updateFields.email = email || null;

  await db
    .update(usersTable)
    .set(updateFields)
    .where(eq(usersTable.userId, userId));

  return {
    ...existing,
    ...updateFields,
  };
}

// ─────────────────────────────────────────────
// Admin: Get staff list
// ─────────────────────────────────────────────
export async function getAdminStaffService({
  search,
  role,
  status,
}: {
  search: string;
  role: string;
  status: string;
}) {
  const rows = await db
    .select()
    .from(usersTable)
    .where(
      or(
        eq(usersTable.role, "staff"),
        eq(usersTable.role, "admin")
      )
    )
    .orderBy(desc(usersTable.createdAt));

  return rows
    .filter((row) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        (row.name || "").toLowerCase().includes(searchLower) ||
        (row.email || "").toLowerCase().includes(searchLower) ||
        String(row.userId).toLowerCase().includes(searchLower);
      const matchesRole =
        !role ||
        role === "ALL" ||
        (role === "Admin" && row.role === "admin") ||
        (role === "Mess Staff" && row.role === "staff") ||
        (role === "Mess Supervisor" && row.role === "staff");
      const matchesStatus =
        !status ||
        status === "ALL" ||
        (status === "Active" && row.status === "active") ||
        (status === "Inactive" && row.status === "inactive");
      return matchesSearch && matchesRole && matchesStatus;
    })
    .map((row) => ({
      id: String(row.userId),
      userId: row.userId,
      employeeId: `EMP-${String(row.userId).padStart(4, "0")}`,
      name: row.name,
      email: row.email || "",
      role: row.role === "admin" ? "Admin" : "Mess Staff",
      messHall: "Main Mess Hall",
      status: row.status === "active" ? "Active" : "Inactive",
      avatarUrl: row.photoUrl || "",
      phone: row.phoneNumber || "",
    }));
}

// ─────────────────────────────────────────────
// Admin: Token scan attempts (used bookings)
// ─────────────────────────────────────────────
export async function getAdminTokenAttemptsService({
  search,
  resultFilter,
}: {
  search: string;
  resultFilter: string;
}) {
  const rows = await db
    .select({
      bookingId: mealBookingTable.mealBookingId,
      tokenHash: mealBookingTable.tokenHash,
      tokenStatus: mealBookingTable.tokenStatus,
      usedAt: mealBookingTable.usedAt,
      activeMealDate: mealBookingTable.activeMealDate,
      createdAt: mealBookingTable.createdAt,
      // student
      studentName: usersTable.name,
      rollNumber: usersTable.rollNumber,
      hostel: usersTable.hostel,
      room: usersTable.room,
      userId: usersTable.userId,
      // meal
      mealType: mealSettingsTable.mealType,
    })
    .from(mealBookingTable)
    .leftJoin(usersTable, eq(mealBookingTable.userId, usersTable.userId))
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
    .orderBy(desc(mealBookingTable.usedAt))
    .limit(200);

  return rows
    .filter((row) => {
      const searchLower = search.toLowerCase();
      const matchesSearch =
        !search ||
        (row.studentName || "").toLowerCase().includes(searchLower) ||
        (row.rollNumber || "").toLowerCase().includes(searchLower) ||
        (row.tokenHash || "").toLowerCase().includes(searchLower);
      const isUsed = row.tokenStatus === "used";
      if (resultFilter === "ALLOWED") return matchesSearch && isUsed;
      if (resultFilter === "DENIED") return matchesSearch && !isUsed;
      return matchesSearch;
    })
    .map((row) => ({
      id: `att_${row.bookingId}`,
      tokenCode: row.tokenHash || `QR-${row.bookingId}`,
      scannedByStaffId: "staff_system",
      scannedByStaffName: "Staff Scanner",
      scannedAt: row.usedAt || row.activeMealDate || row.createdAt || "",
      status: row.tokenStatus === "used" ? "Success" : row.tokenStatus === "expired" ? "Expired" : "Invalid",
      studentName: row.studentName || "Unknown",
      rollNumber: row.rollNumber || "N/A",
      hostel: row.hostel || "N/A",
      room: row.room || "N/A",
      roomNumber: row.room || "N/A",
      mealType: row.mealType
        ? row.mealType.charAt(0).toUpperCase() + row.mealType.slice(1)
        : "Unknown",
      message:
        row.tokenStatus === "used"
          ? "Valid Pass Verified! Entry Permitted."
          : row.tokenStatus === "expired"
            ? "Token Expired!"
            : "Token not yet used or invalid.",
    }));
}

// ─────────────────────────────────────────────
// Admin: Reports / analytics for a specific date
// ─────────────────────────────────────────────
export async function getAdminReportsService(date: string) {
  const isAllTime = date === "all";

  // All bookings for the date
  const query = db
    .select({
      bookingId: mealBookingTable.mealBookingId,
      tokenStatus: mealBookingTable.tokenStatus,
      mealType: mealSettingsTable.mealType,
      price: mealSettingsTable.price,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId));

  const dateBookings = isAllTime
    ? await query
    : await query.where(eq(mealBookingTable.activeMealDate, date));

  const totalBookings = dateBookings.length;
  const consumed = dateBookings.filter((b) => b.tokenStatus === "used").length;
  const unused = totalBookings - consumed;

  const totalRevenue = dateBookings.reduce((sum, b) => sum + Number(b.price || 0), 0);

  // Breakdown by meal type
  const mealTypes = ["breakfast", "lunch", "snacks", "dinner"];
  const topMeals = mealTypes
    .map((type) => {
      const count = dateBookings.filter((b) => b.mealType === type).length;
      return {
        name: type.charAt(0).toUpperCase() + type.slice(1),
        count,
      };
    })
    .filter((m) => m.count > 0)
    .sort((a, b) => b.count - a.count);

  // Last 7 days history
  const history: Array<{
    date: string;
    bookings: number;
    consumed: number;
    unused: number;
    revenue: number;
    status: string;
  }> = [];

  const baseDate = isAllTime || isNaN(new Date(date).getTime()) ? new Date() : new Date(date);

  for (let i = 6; i >= 0; i--) {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);

    const dayRows = await db
      .select({
        tokenStatus: mealBookingTable.tokenStatus,
        price: mealSettingsTable.price,
      })
      .from(mealBookingTable)
      .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId))
      .where(eq(mealBookingTable.activeMealDate, dateStr));

    const dayBookings = dayRows.length;
    const dayConsumed = dayRows.filter((r) => r.tokenStatus === "used").length;
    const dayRevenue = dayRows.reduce((sum, r) => sum + Number(r.price || 0), 0);

    if (dayBookings > 0) {
      history.push({
        date: dateStr,
        bookings: dayBookings,
        consumed: dayConsumed,
        unused: dayBookings - dayConsumed,
        revenue: dayRevenue,
        status: "Completed",
      });
    }
  }

  return {
    date,
    totalBookings,
    totalMealsServed: consumed,
    totalRevenue,
    unusedPasses: unused,
    fulfillmentRate: totalBookings > 0 ? Math.round((consumed / totalBookings) * 100) : 0,
    topMeals,
    history,
  };
}

// ─────────────────────────────────────────────
// Admin: Dashboard stats for a specific date
// ─────────────────────────────────────────────
export async function getAdminDashboardStatsService(date: string) {
  const isAllTime = date === "all";

  // Bookings for the date (or all-time)
  const query = db
    .select({
      bookingId: mealBookingTable.mealBookingId,
      tokenStatus: mealBookingTable.tokenStatus,
      mealType: mealSettingsTable.mealType,
      price: mealSettingsTable.price,
      mealStartAt: mealSettingsTable.mealStartAt,
      mealEndAt: mealSettingsTable.mealEndAt,
      createdAt: mealBookingTable.createdAt,
    })
    .from(mealBookingTable)
    .leftJoin(mealSettingsTable, eq(mealBookingTable.mealId, mealSettingsTable.mealId));

  const todayBookings = isAllTime
    ? await query
    : await query.where(eq(mealBookingTable.activeMealDate, date));

  const totalBookings = todayBookings.length;
  const consumed = todayBookings.filter((b) => b.tokenStatus === "used").length;
  const unused = totalBookings - consumed;
  const revenue = todayBookings.reduce((sum, b) => sum + Number(b.price || 0), 0);

  // Meal breakdown
  const mealTypes = ["breakfast", "lunch", "dinner", "snacks"] as const;
  const mealTimings: Record<string, string> = {
    breakfast: "7:30–9:30 AM",
    lunch: "12:30–2:30 PM",
    dinner: "7:30–9:30 PM",
    snacks: "5:00–6:00 PM",
  };

  const mealBreakdown = mealTypes
    .map((type) => {
      const meals = todayBookings.filter((b) => b.mealType === type);
      const bookingsCount = meals.length;
      const consumedCount = meals.filter((m) => m.tokenStatus === "used").length;
      const mealRevenue = meals.reduce((sum, m) => sum + Number(m.price || 0), 0);
      return {
        type: type.charAt(0).toUpperCase() + type.slice(1),
        timing: mealTimings[type] || "",
        bookings: bookingsCount,
        consumed: consumedCount,
        unused: bookingsCount - consumedCount,
        revenue: mealRevenue,
      };
    })
    .filter((m) => m.bookings > 0);

  // Last 7 days chart
  const chartBars: Array<{ day: string; bookings: number; consumed: number }> = [];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const chartBaseDate = isAllTime || isNaN(new Date(date).getTime()) ? new Date() : new Date(date);

  for (let i = 6; i >= 0; i--) {
    const d = new Date(chartBaseDate);
    d.setDate(chartBaseDate.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    const dayName = dayNames[d.getDay()] ?? "";

    const dayRows = await db
      .select({ tokenStatus: mealBookingTable.tokenStatus })
      .from(mealBookingTable)
      .where(eq(mealBookingTable.activeMealDate, dateStr));

    chartBars.push({
      day: dayName,
      bookings: dayRows.length,
      consumed: dayRows.filter((r) => r.tokenStatus === "used").length,
    });
  }

  return {
    date,
    totalBookings,
    mealsConsumed: consumed,
    unusedPasses: unused,
    revenue,
    fulfillmentRate: totalBookings > 0 ? Math.round((consumed / totalBookings) * 100) : 0,
    mealBreakdown,
    chartBars,
  };
}

// ─────────────────────────────────────────────
// Admin: All payments
// ─────────────────────────────────────────────
export async function getAdminPaymentsService({
  search,
  status,
}: {
  search: string;
  status: string;
}) {
  const rows = await db
    .select({
      paymentId: paymentTable.paymentId,
      amount: paymentTable.amount,
      paymentMethod: paymentTable.paymentMethod,
      paymentStatus: paymentTable.paymentStatus,
      gatewayOrderId: paymentTable.gatewayOrderId,
      gatewayPaymentId: paymentTable.gatewayPaymentId,
      paymentDate: paymentTable.paymentDate,
      createdAt: paymentTable.createdAt,
      // student
      studentName: usersTable.name,
      rollNumber: usersTable.rollNumber,
      // meal
      mealType: mealSettingsTable.mealType,
    })
    .from(paymentTable)
    .leftJoin(usersTable, eq(paymentTable.userId, usersTable.userId))
    .leftJoin(mealSettingsTable, eq(paymentTable.mealId, mealSettingsTable.mealId))
    .orderBy(desc(paymentTable.createdAt));

  return rows
    .filter((row) => {
      const searchLower = search.toLowerCase();
      const txnId = row.gatewayPaymentId || row.gatewayOrderId || `${row.paymentId}`;
      const matchesSearch =
        !search ||
        txnId.toLowerCase().includes(searchLower) ||
        (row.studentName || "").toLowerCase().includes(searchLower) ||
        (row.rollNumber || "").toLowerCase().includes(searchLower);
      const matchesStatus =
        !status ||
        status === "ALL" ||
        (status === "Completed" && row.paymentStatus === "success") ||
        (status === "Pending" && row.paymentStatus === "pending") ||
        (status === "Failed" && row.paymentStatus === "failed") ||
        row.paymentStatus === status.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .map((row) => ({
      id: row.paymentId,
      transactionId: row.gatewayPaymentId || row.gatewayOrderId || `TXN-${row.paymentId}`,
      gatewayPaymentId: row.gatewayPaymentId || "",
      studentName: row.studentName || "Unknown",
      rollNumber: row.rollNumber || "N/A",
      purpose:
        row.mealType
          ? `Meal Booking - ${row.mealType.charAt(0).toUpperCase() + row.mealType.slice(1)}`
          : "Meal Booking",
      paymentMethod: row.paymentMethod === "online" ? "Razorpay UPI" : "Cash",
      timestamp: row.paymentDate || row.createdAt || "",
      created_at: row.createdAt || "",
      amount: row.amount,
      status:
        row.paymentStatus === "success"
          ? "Completed"
          : row.paymentStatus === "pending"
            ? "Pending"
            : row.paymentStatus === "failed"
              ? "Failed"
              : "Refunded",
    }));
}
