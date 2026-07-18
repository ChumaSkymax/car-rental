import { NextRequest, NextResponse } from "next/server";

import {
  cancelBooking,
  calculatePrice,
  checkCarAvailability,
  createBookingForUser,
  getUserBookings,
  updateBooking,
} from "@/actions/booking.actions";
import {
  getAllCars,
  getCarById,
  recommendVehicle,
} from "@/actions/car.actions";

// This one endpoint is the "server URL" for every Vapi tool. Vapi POSTs here
// when the assistant decides to use a tool; we run the matching action and hand
// back a short sentence the assistant can read out loud.

// Vapi sends `arguments` as either a real object or a JSON string — handle both.
function parseArgs(raw: unknown): Record<string, any> {
  if (raw == null) return {};
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return raw as Record<string, any>;
}

// The user id is injected from the signed-in browser at call start
// (`variableValues.userId`), never chosen by the AI. It can sit in a few places
// depending on Vapi's payload, so we look in the likely spots.
function extractUserId(message: any): string | undefined {
  return (
    message?.call?.assistantOverrides?.variableValues?.userId ??
    message?.assistantOverrides?.variableValues?.userId ??
    message?.call?.variableValues?.userId ??
    message?.variableValues?.userId
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Run one tool and return a plain-text result for the assistant to speak.
async function runTool(
  name: string,
  args: Record<string, any>,
  userId: string | undefined,
): Promise<string> {
  switch (name) {
    case "searchCars": {
      const result = await getAllCars({
        search: args.search,
        category: args.category,
        location: args.location,
        fuel: args.fuel,
        transmission: args.transmission,
        limit: args.limit ?? 5,
      });
      if (!result.success) return result.error;
      if (result.cars.length === 0) return "No cars matched that search.";
      return result.cars
        .map(
          (car: any) =>
            `${car.name} (${car.type}) — $${car.pricePerDay}/day in ${car.location}, id ${car._id}`,
        )
        .join("; ");
    }

    case "recommendVehicle": {
      const result = await recommendVehicle({
        type: args.type,
        location: args.location,
        fuel: args.fuel,
        transmission: args.transmission,
        minSeats: args.minSeats,
        maxPricePerDay: args.maxPricePerDay,
        limit: args.limit ?? 3,
      });
      if (!result.success) return result.error;
      if (result.cars.length === 0)
        return "I couldn't find a car matching that.";
      return result.cars
        .map(
          (car: any) =>
            `${car.name} (${car.type}) — $${car.pricePerDay}/day, ${car.seats} seats, id ${car._id}`,
        )
        .join("; ");
    }

    case "getCarDetails": {
      const result = await getCarById(args.carId);
      if (!result.success) return result.error;

      const car = result.car;
      const rating = car.rating ? `${car.rating} out of 5` : "not rated yet";
      const status = car.available
        ? "available to book"
        : "not available right now";

      return (
        `${car.name} is a ${car.year} ${car.type} with ${car.seats} seats, ` +
        `${car.fuel} fuel, and ${car.transmission} transmission, based in ${car.location}. ` +
        `It's $${car.pricePerDay} per day, rated ${rating}, and ${status}.` +
        (car.description ? ` ${car.description}` : "")
      );
    }

    case "checkAvailability": {
      const result = await checkCarAvailability(
        args.carId,
        args.startDate,
        args.endDate,
      );
      if (!result.success) return result.error;
      return result.available
        ? "Yes, that car is available for those dates."
        : "Sorry, that car is not available for those dates.";
    }

    case "calculatePrice": {
      const result = await calculatePrice(
        args.carId,
        args.startDate,
        args.endDate,
      );
      if (!result.success) return result.error;
      return `That's ${result.days} day(s) at $${result.pricePerDay}/day, for a total of $${result.total}.`;
    }

    case "createBooking": {
      if (!userId) return "The user needs to be signed in to book.";
      const result = await createBookingForUser(userId, {
        carId: args.carId,
        pickupLocation: args.pickupLocation,
        startDate: args.startDate,
        endDate: args.endDate,
        contactEmail: args.contactEmail,
        contactPhone: args.contactPhone,
      });
      if (!result.success) return result.error;
      return `Booking confirmed. Reference ${result.booking.bookingID}, total $${result.booking.totalPrice}.`;
    }

    case "getUserBookings": {
      if (!userId) return "The user needs to be signed in to view bookings.";
      const result = await getUserBookings(userId);
      if (!result.success) return result.error;
      if (result.bookings.length === 0) return "You have no bookings.";
      // Return BOTH ids: the human reference (what the assistant reads out
      // loud) and the internal id (what it passes to cancel/update — an
      // exact, unambiguous handle, same convention as searchCars).
      return result.bookings
        .map(
          (booking: any) =>
            `${booking.bookingID}: ${booking.car?.name ?? "car"} from ${formatDate(booking.startDate)} to ${formatDate(booking.endDate)}, ${booking.status}, id ${booking._id}`,
        )
        .join("; ");
    }

    case "cancelBooking": {
      if (!userId) return "The user needs to be signed in to cancel a booking.";
      const result = await cancelBooking(userId, args.bookingId);
      if (!result.success) return result.error;
      return "Your booking has been cancelled.";
    }

    case "updateBooking": {
      if (!userId) return "The user needs to be signed in to update a booking.";
      const result = await updateBooking(userId, args.bookingId, {
        startDate: args.startDate,
        endDate: args.endDate,
        pickupLocation: args.pickupLocation,
      });
      if (!result.success) return result.error;
      return "Your booking has been updated.";
    }

    default:
      return `Unknown tool: ${name}`;
  }
}

export async function POST(req: NextRequest) {
  // 1. Verify the request really came from Vapi (shared secret).
  const secret = req.headers.get("x-vapi-secret");
  if (
    !process.env.VAPI_SERVER_SECRET ||
    secret !== process.env.VAPI_SERVER_SECRET
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Read the payload.
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const message = body?.message;
  const toolCalls: any[] = message?.toolCalls ?? message?.toolCallList ?? [];

  // Only tool-call messages are actioned; ignore other webhook types quietly.
  if (toolCalls.length === 0) {
    return NextResponse.json({ results: [] });
  }

  const userId = extractUserId(message);

  // 3. Run every tool call and collect a result per call id.
  const results = await Promise.all(
    toolCalls.map(async (call) => {
      const toolCallId = call.id ?? call.toolCallId;
      const name = call.function?.name ?? call.name;
      const args = parseArgs(call.function?.arguments ?? call.arguments);

      try {
        const result = await runTool(name, args, userId);
        return { toolCallId, result };
      } catch (error) {
        console.error(`Tool "${name}" failed:`, error);
        return {
          toolCallId,
          result: "Sorry, something went wrong running that.",
        };
      }
    }),
  );

  // 4. Return in the shape Vapi expects.
  return NextResponse.json({ results });
}
