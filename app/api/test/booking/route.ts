import { createBooking } from "@/actions/booking.actions";
import { NextResponse } from "next/server";

// Temporary endpoint to test createBooking from a REST client / curl.
// You must be signed in (the request must carry your auth cookie), because
// createBooking reads the customer from the session.
//

// This is a dev-only test endpoint. In production it behaves as if the route
// doesn't exist (404), so it can never be hit on a live deployment.
function notInProduction() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return null;
}

export async function POST(request: Request) {
  const blocked = notInProduction();
  if (blocked) return blocked;

  let body;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body" },
      { status: 400 },
    );
  }

  const result = await createBooking(body);

  return NextResponse.json(result, { status: result.success ? 201 : 400 });
}

export async function GET(request: Request) {
  const blocked = notInProduction();
  if (blocked) return blocked;

  const { searchParams } = new URL(request.url);
  const page = Number(searchParams.get("page") || "1");
  const limit = Number(searchParams.get("limit") || "10");

  // const results = await getBookings({ page, limit });

  return NextResponse.json({ page, limit });
}
