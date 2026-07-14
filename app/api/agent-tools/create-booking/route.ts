import { NextRequest, NextResponse } from "next/server";
import { createBooking } from "@/actions/booking.actions";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const bookingResults = await createBooking(body);
    return NextResponse.json(bookingResults);
  } catch (error) {
    console.error("Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 },
    );
  }
}
