export interface ICarProps {
  id: string;
  name: string;
  type: string;
  year: number;
  seats: number;
  fuel: string;
  transmission: string;
  location: string;
  pricePerDay: number;
  rating: number;
  available: boolean;
  description: string;
  images: string[];
}

// types/customer.ts

export interface CustomerType {
  id: number;

  title: string;

  description: string;

  features: string[];
}

export interface CustomersSection {
  heading: string;

  subheading: string;

  customerTypes: CustomerType[];
}

// Mirrors BOOKING_STATUSES in database/models/booking.model.ts
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Active"
  | "Completed"
  | "Cancelled";

// Serialized booking as the UI receives it (dates are ISO strings, ObjectIds
// are strings). `user` and `car` are the populated references.
export interface IBooking {
  _id: string;

  bookingID: string;

  user: IUser;

  car: ICar;

  contactName: string;

  contactEmail: string;

  contactPhone: string;

  pickupLocation: string;

  dropoffLocation?: string;

  startDate: string;

  endDate: string;

  totalPrice: number;

  status: BookingStatus;

  createdAt: string;

  updatedAt: string;
}

export interface IUser {
  _id: string;
  name: string;
  email: string;
  phone: string;
  role: "user" | "admin";
}

export interface ICar {
  _id: string;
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
}
