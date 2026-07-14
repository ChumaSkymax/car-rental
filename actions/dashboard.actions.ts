"use server";

import Booking from "@/database/models/booking.model";
import Car from "@/database/models/car.model";
import User from "@/database/models/user.model";
import dbConnect, { MONGODB_DB } from "@/database/mongodb";

export async function getDashboardStats() {
  try {
    const db = await dbConnect();
    if (db.connection.db?.databaseName !== MONGODB_DB) {
      return { success: false as const, error: "Database connection error" };
    }

    // Counts are computed in the database (not by loading whole collections),
    // and revenue is summed with an aggregation over confirmed bookings only.
    const [totalCars, totalUsers, totalBookings, revenue] = await Promise.all([
      Car.countDocuments(),
      User.countDocuments({ role: "user" }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { status: "Confirmed" } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
    ]);

    return {
      success: true as const,
      stats: {
        totalCars,
        totalUsers,
        totalBookings,
        totalRevenue: revenue[0]?.total ?? 0,
      },
    };
  } catch (error: unknown) {
    console.error("Error loading dashboard stats:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to load stats",
    };
  }
}
