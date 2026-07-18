"use server";

import { isValidObjectId } from "mongoose";

import Booking from "@/database/models/booking.model";
import Car from "@/database/models/car.model";
import dbConnect, { MONGODB_DB } from "@/database/mongodb";
import { revalidatePath } from "next/cache";

type CarFormValues = {
  name: string;
  type: string;
  year: number;
  seats: number;
  fuel: string;
  transmission: string;
  location: string;
  pricePerDay: number;
  rating?: number;
  available: boolean;
  description?: string;
  images: string[];
};

async function assertCorrectDatabase() {
  const db = await dbConnect();
  const databaseName = db.connection.db?.databaseName;

  if (databaseName !== MONGODB_DB) {
    throw new Error(`Connected to wrong database: ${databaseName}`);
  }
}

export async function createCar(carData: CarFormValues) {
  try {
    await assertCorrectDatabase();

    const existingCar = await Car.findOne({ name: carData.name }).lean();

    if (existingCar) {
      return { success: false, error: "Car with this name already exists" };
    }

    const newCar = await Car.create(carData);

    revalidatePath("/dashboard/cars");

    return { success: true, car: JSON.parse(JSON.stringify(newCar)) };
  } catch (error: unknown) {
    console.error("Error creating car:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function updateCar(id: string, carData: CarFormValues) {
  try {
    if (!isValidObjectId(id)) {
      return { success: false, error: "Invalid car id" };
    }

    await assertCorrectDatabase();

    const duplicateCar = await Car.findOne({
      name: carData.name,
      _id: { $ne: id },
    }).lean();

    if (duplicateCar) {
      return { success: false, error: "Car with this name already exists" };
    }

    const updatedCar = await Car.findByIdAndUpdate(id, carData, {
      returnDocument: "after",
      runValidators: true,
    }).lean();

    if (!updatedCar) {
      return { success: false, error: "Car not found" };
    }

    revalidatePath("/dashboard/cars");

    return { success: true, car: JSON.parse(JSON.stringify(updatedCar)) };
  } catch (error: unknown) {
    console.error("Error updating car:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function deleteCar(id: string) {
  try {
    if (!isValidObjectId(id)) {
      return { success: false, error: "Invalid car id" };
    }

    await assertCorrectDatabase();

    // Don't delete a car that still has active bookings — it would leave those
    // bookings pointing at a car that no longer exists.
    const activeBooking = await Booking.findOne({
      car: id,
      status: { $in: ["Pending", "Confirmed"] },
    }).lean();

    if (activeBooking) {
      return {
        success: false,
        error: "Cannot delete a car with active bookings",
      };
    }

    const deletedCar = await Car.findByIdAndDelete(id).lean();

    if (!deletedCar) {
      return { success: false, error: "Car not found" };
    }

    revalidatePath("/dashboard/cars");

    return { success: true };
  } catch (error: unknown) {
    console.error("Error deleting car:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

type GetAllCarsParams = {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  location?: string;
  fuel?: string;
  transmission?: string;
};

// Escape a user string so it can be dropped literally inside a RegExp
// (stops characters like "." or "(" from breaking the query or over-matching).
function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Whole-value match, but case-insensitive: "suv" matches "SUV", not "Luxury SUV".
function exactInsensitive(value: string) {
  return { $regex: `^${escapeRegex(value)}$`, $options: "i" };
}

export async function getAllCars({
  page = 1,
  limit = 10,
  search,
  category,
  location,
  fuel,
  transmission,
}: GetAllCarsParams) {
  try {
    await assertCorrectDatabase();

    const filter: Record<string, any> = {};
    // Name/location are partial + case-insensitive so "los angeles" or a
    // transcribed "Los Angeles, CA" still match a "Los Angeles" car. Type/fuel/
    // transmission are whole-value but case-insensitive so "suv" matches "SUV".
    // (Dropdown values still match themselves, so the dashboard is unaffected.)
    if (search) {
      filter.name = { $regex: escapeRegex(search), $options: "i" };
    }
    if (category) {
      filter.type = exactInsensitive(category);
    }
    if (location) {
      filter.location = { $regex: escapeRegex(location), $options: "i" };
    }
    if (fuel) {
      filter.fuel = exactInsensitive(fuel);
    }
    if (transmission) {
      filter.transmission = exactInsensitive(transmission);
    }

    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const safePage = Math.max(page, 1);
    const skip = (safePage - 1) * safeLimit;

    const [cars, totalCars] = await Promise.all([
      Car.find(filter)
        .select(
          "name type year seats fuel transmission location pricePerDay rating available description images",
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      Car.countDocuments(filter),
    ]);

    return {
      success: true as const,
      cars: JSON.parse(JSON.stringify(cars)),
      totalCars,
      page: safePage,
      totalPages: Math.ceil(totalCars / safeLimit),
    };
  } catch (error: unknown) {
    console.error("Error connecting to database:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function getCarFilterOptions() {
  try {
    await assertCorrectDatabase();

    // Pull the distinct values straight from the collection so the filter
    // dropdowns always reflect what's actually in the database.
    const [types, locations, fuels, transmissions] = await Promise.all([
      Car.distinct("type"),
      Car.distinct("location"),
      Car.distinct("fuel"),
      Car.distinct("transmission"),
    ]);

    return {
      success: true as const,
      options: {
        types: (types as string[]).sort(),
        locations: (locations as string[]).sort(),
        fuels: (fuels as string[]).sort(),
        transmissions: (transmissions as string[]).sort(),
      },
    };
  } catch (error: unknown) {
    console.error("Error fetching car filter options:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

export async function getCarById(id: string) {
  try {
    if (!isValidObjectId(id)) {
      return { success: false as const, error: "Invalid car id" };
    }

    const car = await Car.findById(id)
      .select(
        " carId name type year seats fuel transmission location pricePerDay rating available description images",
      )
      .lean();

    if (!car) {
      return { success: false as const, error: "Car not found" };
    }

    return { success: true as const, car: JSON.parse(JSON.stringify(car)) };
  } catch (error: unknown) {
    console.error("Error connecting to database:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

type RecommendVehicleParams = {
  type?: string;
  location?: string;
  fuel?: string;
  transmission?: string;
  minSeats?: number;
  maxPricePerDay?: number;
  limit?: number;
};

// Suggest cars that match what the customer is after. Only available cars are
// considered, and the best-rated ones come first. Used by the AI assistant.
export async function recommendVehicle(params: RecommendVehicleParams) {
  try {
    await assertCorrectDatabase();

    // Start with "only cars that are available", then add each filter the
    // caller provided.
    const filter: Record<string, any> = { available: true };

    if (params.type) filter.type = params.type;
    if (params.location) filter.location = params.location;
    if (params.fuel) filter.fuel = params.fuel;
    if (params.transmission) filter.transmission = params.transmission;
    if (params.minSeats) filter.seats = { $gte: params.minSeats };
    if (params.maxPricePerDay) filter.pricePerDay = { $lte: params.maxPricePerDay };

    // Return a few suggestions (1–10), best rated first.
    const safeLimit = Math.min(Math.max(params.limit ?? 3, 1), 10);

    const cars = await Car.find(filter)
      .sort({ rating: -1 })
      .limit(safeLimit)
      .lean();

    return {
      success: true as const,
      cars: JSON.parse(JSON.stringify(cars)),
    };
  } catch (error: unknown) {
    console.error("Error recommending vehicles:", error);
    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
