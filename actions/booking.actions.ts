"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";

import { getCurrentUser } from "@/actions/user.actions";
import Booking, { BOOKING_STATUSES } from "@/database/models/booking.model";
import Car from "@/database/models/car.model";
import User from "@/database/models/user.model";
import dbConnect, { MONGODB_DB } from "@/database/mongodb";

// What the client is allowed to send. Notice it does NOT include the price, the
// user, the status, or the booking id — those are decided on the server so they
// can't be tampered with.
type CreateBookingInput = {
  carId: string;
  pickupLocation: string;
  dropoffLocation?: string;
  startDate: string;
  endDate: string;
  // Optional contact details for this booking. When omitted, they default to
  // the signed-in user's profile.
  contactName?: string;
  contactEmail?: string;
  contactPhone?: string;
};

// Bookings in these states still "hold" the car for their dates.
const BLOCKING_STATUSES = ["Pending", "Confirmed"];

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Simple format checks for the contact details.
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[1-9]\d{9,14}$/;

// A short, human-friendly reference like "DX-2026-7H3K9Q".
function generateBookingId() {
  const year = new Date().getFullYear();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DX-${year}-${random}`;
}

// Thin wrapper used from the browser: it figures out who is signed in (from the
// session) and hands the id to the core below. The AI webhook skips this and
// calls `createBookingForUser` directly with the id it already has.
export async function createBooking(bookingData: CreateBookingInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false as const, error: "You must be signed in to book" };
  }
  return createBookingForUser(currentUser._id, bookingData);
}

// The core booking logic. It takes the user id directly, so it works for both
// the browser (via the wrapper above) and the AI assistant.
export async function createBookingForUser(
  userId: string,
  bookingData: CreateBookingInput,
) {
  try {
    // 1. Make sure we were given a real user, and load their profile (used to
    //    fill in the contact details when the caller doesn't provide them).
    if (!isValidObjectId(userId)) {
      return { success: false as const, error: "Invalid user" };
    }

    // 2. Connect to the database (and make sure it's the right one).
    const db = await dbConnect();
    if (db.connection.db?.databaseName !== MONGODB_DB) {
      return { success: false as const, error: "Database connection error" };
    }

    const currentUser = await User.findById(userId).lean();
    if (!currentUser) {
      return { success: false as const, error: "User not found" };
    }

    // 3. Basic input checks.
    if (!isValidObjectId(bookingData.carId)) {
      return { success: false as const, error: "Invalid car" };
    }
    if (!bookingData.pickupLocation.trim()) {
      return { success: false as const, error: "Pickup location is required" };
    }

    // 3b. Resolve the contact details: use what was sent, otherwise fall back to
    //     the signed-in user's profile.
    const contactName = bookingData.contactName?.trim() || currentUser.name;
    const contactEmail = bookingData.contactEmail?.trim() || currentUser.email;
    const contactPhone = bookingData.contactPhone?.trim() || currentUser.phone;

    if (!contactName) {
      return { success: false as const, error: "Contact name is required" };
    }
    if (!contactEmail || !EMAIL_REGEX.test(contactEmail)) {
      return {
        success: false as const,
        error: "A valid contact email is required",
      };
    }
    // Phone is optional — only validate the format when one is provided.
    if (contactPhone && !PHONE_REGEX.test(contactPhone)) {
      return {
        success: false as const,
        error: "Please enter a valid contact phone",
      };
    }

    // 4. JavaScript converts the incoming date string into a Date object.
    const startDate = new Date(bookingData.startDate);
    const endDate = new Date(bookingData.endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return { success: false as const, error: "Invalid dates" };
    }

    // Compare against the start of today, so a booking starting today is allowed.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return {
        success: false as const,
        error: "Start date cannot be in the past",
      };
    }
    if (endDate <= startDate) {
      return {
        success: false as const,
        error: "End date must be after the start date",
      };
    }

    // 5. Make sure the car exists and is available.
    const car = await Car.findById(bookingData.carId).lean();
    if (!car) {
      return { success: false as const, error: "Car not found" };
    }
    if (!car.available) {
      return { success: false as const, error: "This car is not available" };
    }

    // 6. Prevent double-booking: reject if another active booking overlaps the
    //    requested dates. Two ranges overlap when each starts before the other ends.
    const overlappingBooking = await Booking.findOne({
      car: car._id,
      status: { $in: BLOCKING_STATUSES },
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    }).lean();

    if (overlappingBooking) {
      return {
        success: false as const,
        error: "Car is already booked for these dates",
      };
    }

    // 7. Work out the price on the server (never trust a price sent by the client).
    const days = Math.ceil(
      (endDate.getTime() - startDate.getTime()) / MS_PER_DAY,
    );
    const totalPrice = days * car.pricePerDay;

    // 8. Create the booking. `status` defaults to "Pending" in the model.
    const newBooking = await Booking.create({
      bookingID: generateBookingId(),
      user: currentUser._id,
      car: car._id,
      contactName,
      contactEmail,
      contactPhone,
      pickupLocation: bookingData.pickupLocation.trim(),
      dropoffLocation: bookingData.dropoffLocation?.trim(),
      startDate,
      endDate,
      totalPrice,
    });

    // 9. Refresh the pages that list bookings.
    revalidatePath("/bookings");
    revalidatePath("/dashboard/bookings");

    return {
      success: true as const,
      booking: JSON.parse(JSON.stringify(newBooking)),
    };
  } catch (error: unknown) {
    console.error("Error creating booking:", error);
    return {
      success: false as const,
      error:
        error instanceof Error ? error.message : "Failed to create booking",
    };
  }
}

async function assertCorrectDatabase() {
  const db = await dbConnect();
  const databaseName = db.connection.db?.databaseName;

  if (databaseName !== MONGODB_DB) {
    throw new Error(`Connected to wrong database: ${databaseName}`);
  }
}

// Advisory check used by the booking form before "Book Now". The authoritative
// re-check still happens inside createBooking (guards against the race where a
// car gets booked between checking and booking).
export async function checkCarAvailability(
  carId: string,
  startDate: string,
  endDate: string,
) {
  try {
    if (!isValidObjectId(carId)) {
      return { success: false as const, error: "Invalid car" };
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return { success: false as const, error: "Invalid dates" };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      return { success: false as const, error: "Start date cannot be in the past" };
    }
    if (end <= start) {
      return { success: false as const, error: "End date must be after the start date" };
    }

    await assertCorrectDatabase();

    const car = await Car.findById(carId).select("available").lean();
    if (!car) {
      return { success: false as const, error: "Car not found" };
    }

    // A delisted car is never bookable, regardless of dates.
    if (!car.available) {
      return { success: true as const, available: false };
    }

    // Date-range availability: is there an active booking overlapping the range?
    const overlappingBooking = await Booking.findOne({
      car: carId,
      status: { $in: BLOCKING_STATUSES },
      startDate: { $lte: end },
      endDate: { $gte: start },
    }).lean();

    return { success: true as const, available: !overlappingBooking };
  } catch (error: unknown) {
    console.error("Error checking availability:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to check availability",
    };
  }
}

export async function getBookingFilterOptions() {
  try {
    await assertCorrectDatabase();

    // Distinct car ids and pickup locations actually present in bookings.
    const [carIds, locations] = await Promise.all([
      Booking.distinct("car"),
      Booking.distinct("pickupLocation"),
    ]);

    // Turn the car ObjectIds into { id, name } so the dropdown can show names
    // while filtering by id.
    const cars = await Car.find({ _id: { $in: carIds } })
      .select("name") //this select only name
      .sort({ name: 1 }) // name: 1 return or arrange names alphabetically a-z
      .lean(); //return a clean mongo db document

    return {
      success: true as const,
      options: {
        cars: cars.map((car) => ({
          id: String(car._id),
          name: car.name as string,
        })),
        locations: (locations as string[]).sort(),
      },
    };
  } catch (error: unknown) {
    return {
      success: false as const,
      error:
        error instanceof Error
          ? error.message
          : "Failed to fetch booking filter options",
    };
  }
}

type getBookingsParams = {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  car?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
};

export async function getBookings({
  page = 1,
  limit = 10,
  search,
  status,
  car,
  location,
  startDate,
  endDate,
}: getBookingsParams) {
  try {
    await assertCorrectDatabase();

    const filter: Record<string, any> = {};

    if (search) {
      filter.$or = [
        { bookingID: { $regex: search, $options: "i" } },
        { contactName: { $regex: search, $options: "i" } },
      ];
    }

    if (status) {
      filter.status = status;
    }

    if (car) {
      filter.car = car;
    }

    if (location) {
      filter.pickupLocation = location;
    }

    if (startDate) {
      filter.startDate = { $gte: new Date(startDate) };
    }
    if (endDate) {
      filter.endDate = { $lte: new Date(endDate) };
    }

    const safePage = Math.max(page, 1);
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const skip = (safePage - 1) * safeLimit;

    const [bookings, totalBookings] = await Promise.all([
      Booking.find(filter)
        .populate("user", "name email")
        .populate("car", "name type images")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),

      Booking.countDocuments(filter),
    ]);

    return {
      success: true as const,
      bookings: JSON.parse(JSON.stringify(bookings)),
      totalBookings,
      page: safePage,
      totalPages: Math.ceil(totalBookings / safeLimit),
    };
  } catch (error: unknown) {
    return {
      success: false as const,
      error:
        error instanceof Error ? error.message : "Failed to fetch bookings",
    };
  }
}

export async function updateBookingStatus(bookingId: string, status: string) {
  try {
    if (!isValidObjectId(bookingId)) {
      return { success: false as const, error: "Invalid booking id" };
    }

    // Only allow one of the known statuses.
    if (!(BOOKING_STATUSES as readonly string[]).includes(status)) {
      return { success: false as const, error: "Invalid status" };
    }

    await assertCorrectDatabase();

    const updated = await Booking.findByIdAndUpdate(
      bookingId,
      { status },
      { returnDocument: "after" },
    ).lean();

    if (!updated) {
      return { success: false as const, error: "Booking not found" };
    }

    revalidatePath("/dashboard/bookings");

    return { success: true as const };
  } catch (error: unknown) {
    return {
      success: false as const,
      error:
        error instanceof Error ? error.message : "Failed to update status",
    };
  }
}

// ---------------------------------------------------------------------------
// Tools below take an explicit `userId` (instead of reading the session), so
// they can be called from the AI assistant's webhook, which has no cookies.
// ---------------------------------------------------------------------------

// Look up one of a user's bookings by EITHER its Mongo _id or its human
// reference (e.g. "DX-2026-AB12CD"). The AI assistant only ever sees the human
// reference, so it must be usable to cancel/update a booking. Always scoped to
// the user so nobody can touch someone else's booking.
async function findUserBooking(userId: string, bookingRef: string) {
  const or: Record<string, unknown>[] = [{ bookingID: bookingRef }];
  if (isValidObjectId(bookingRef)) {
    or.push({ _id: bookingRef });
  }
  return Booking.findOne({ user: userId, $or: or }).lean();
}

// Get every booking that belongs to one user, newest first.
export async function getUserBookings(userId: string) {
  try {
    if (!isValidObjectId(userId)) {
      return { success: false as const, error: "Invalid user id" };
    }

    await assertCorrectDatabase();

    const bookings = await Booking.find({ user: userId })
      .populate("car", "name type images") // pull the car's basic details too
      .sort({ createdAt: -1 })
      .lean();

    return {
      success: true as const,
      bookings: JSON.parse(JSON.stringify(bookings)),
    };
  } catch (error: unknown) {
    console.error("Error fetching user bookings:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch bookings",
    };
  }
}

// Cancel a booking — but only if it belongs to this user and isn't already cancelled.
export async function cancelBooking(userId: string, bookingId: string) {
  try {
    if (!isValidObjectId(userId)) {
      return { success: false as const, error: "Invalid user id" };
    }

    await assertCorrectDatabase();

    // Accept either the Mongo _id or the human reference, scoped to this user.
    const booking = await findUserBooking(userId, bookingId);
    if (!booking) {
      return { success: false as const, error: "Booking not found" };
    }
    if (booking.status === "Cancelled") {
      return { success: false as const, error: "This booking is already cancelled" };
    }

    const updated = await Booking.findByIdAndUpdate(
      booking._id,
      { status: "Cancelled" },
      { returnDocument: "after" },
    ).lean();

    revalidatePath("/bookings");
    revalidatePath("/dashboard/bookings");

    return {
      success: true as const,
      booking: JSON.parse(JSON.stringify(updated)),
    };
  } catch (error: unknown) {
    console.error("Error cancelling booking:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to cancel booking",
    };
  }
}

type UpdateBookingInput = {
  startDate?: string;
  endDate?: string;
  pickupLocation?: string;
};

// Change a user's own booking — new dates and/or a new pickup location. When the
// dates change we re-check availability and recalculate the price.
export async function updateBooking(
  userId: string,
  bookingId: string,
  updates: UpdateBookingInput,
) {
  try {
    if (!isValidObjectId(userId)) {
      return { success: false as const, error: "Invalid user id" };
    }

    await assertCorrectDatabase();

    // Accept either the Mongo _id or the human reference, scoped to this user.
    const booking = await findUserBooking(userId, bookingId);
    if (!booking) {
      return { success: false as const, error: "Booking not found" };
    }
    if (booking.status === "Cancelled") {
      return { success: false as const, error: "A cancelled booking can't be updated" };
    }

    // Use the new dates if given, otherwise keep the booking's current ones.
    const startDate = updates.startDate ? new Date(updates.startDate) : new Date(booking.startDate);
    const endDate = updates.endDate ? new Date(updates.endDate) : new Date(booking.endDate);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return { success: false as const, error: "Invalid dates" };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (startDate < today) {
      return { success: false as const, error: "Start date cannot be in the past" };
    }
    if (endDate <= startDate) {
      return { success: false as const, error: "End date must be after the start date" };
    }

    // Build the set of fields to change.
    const changes: Record<string, unknown> = {};
    if (updates.pickupLocation?.trim()) {
      changes.pickupLocation = updates.pickupLocation.trim();
    }

    const datesChanged = Boolean(updates.startDate || updates.endDate);
    if (datesChanged) {
      // Make sure no OTHER active booking overlaps the new dates.
      const overlappingBooking = await Booking.findOne({
        car: booking.car,
        _id: { $ne: booking._id },
        status: { $in: BLOCKING_STATUSES },
        startDate: { $lte: endDate },
        endDate: { $gte: startDate },
      }).lean();

      if (overlappingBooking) {
        return { success: false as const, error: "Car is already booked for those dates" };
      }

      // Recalculate the price from the car's daily rate.
      const car = await Car.findById(booking.car).select("pricePerDay").lean();
      if (!car) {
        return { success: false as const, error: "Car not found" };
      }

      const days = Math.ceil((endDate.getTime() - startDate.getTime()) / MS_PER_DAY);
      changes.startDate = startDate;
      changes.endDate = endDate;
      changes.totalPrice = days * car.pricePerDay;
    }

    const updated = await Booking.findByIdAndUpdate(booking._id, changes, {
      returnDocument: "after",
    }).lean();

    revalidatePath("/bookings");
    revalidatePath("/dashboard/bookings");

    return {
      success: true as const,
      booking: JSON.parse(JSON.stringify(updated)),
    };
  } catch (error: unknown) {
    console.error("Error updating booking:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to update booking",
    };
  }
}

// Work out how much a rental would cost for a car over a date range.
export async function calculatePrice(
  carId: string,
  startDate: string,
  endDate: string,
) {
  try {
    if (!isValidObjectId(carId)) {
      return { success: false as const, error: "Invalid car" };
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return { success: false as const, error: "Invalid dates" };
    }
    if (end <= start) {
      return { success: false as const, error: "End date must be after the start date" };
    }

    await assertCorrectDatabase();

    const car = await Car.findById(carId).select("pricePerDay").lean();
    if (!car) {
      return { success: false as const, error: "Car not found" };
    }

    // Count the whole days between the two dates, then multiply by the rate.
    const days = Math.ceil((end.getTime() - start.getTime()) / MS_PER_DAY);
    const pricePerDay = car.pricePerDay as number;

    return {
      success: true as const,
      days,
      pricePerDay,
      total: days * pricePerDay,
    };
  } catch (error: unknown) {
    console.error("Error calculating price:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to calculate price",
    };
  }
}

// ---------------------------------------------------------------------------
// Session wrappers for the browser. Each one figures out who is signed in and
// hands their id to the userId-based core above — so the UI never has to pass
// a user id around, and the logic lives in one place.
// ---------------------------------------------------------------------------

export async function getMyBookings() {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false as const, error: "You must be signed in" };
  }
  return getUserBookings(currentUser._id);
}

export async function cancelMyBooking(bookingId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false as const, error: "You must be signed in" };
  }
  return cancelBooking(currentUser._id, bookingId);
}

export async function updateMyBooking(
  bookingId: string,
  updates: UpdateBookingInput,
) {
  const currentUser = await getCurrentUser();
  if (!currentUser) {
    return { success: false as const, error: "You must be signed in" };
  }
  return updateBooking(currentUser._id, bookingId, updates);
}
