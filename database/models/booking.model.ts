import { Schema, model, models } from "mongoose";

export const BOOKING_STATUSES = ["Pending", "Confirmed", "Cancelled"] as const;

const BookingSchema = new Schema(
  {
    bookingID: {
      type: String,
      required: true,
      unique: true,
    },

    // The customer who made the booking.
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // The car being rented.
    car: {
      type: Schema.Types.ObjectId,
      ref: "Car",
      required: true,
    },

    // Contact details for THIS booking (a snapshot — may differ from the
    // account owner, e.g. when booking for a friend). Defaulted from the
    // user's profile in the action when not provided.
    contactName: {
      type: String,
      required: true,
    },

    contactEmail: {
      type: String,
      required: true,
    },

    contactPhone: {
      type: String,
    },

    pickupLocation: {
      type: String,
      required: true,
    },

    dropoffLocation: {
      type: String,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "Pending",
    },
  },
  {
    timestamps: true,
  },
);

const Booking = models.Booking || model("Booking", BookingSchema, "bookings");

export default Booking;
