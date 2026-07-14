import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required"),

  email: z.string().email("Invalid email"),

  phone: z
    .string()
    .regex(/^\+?[1-9]\d{9,14}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),

  password: z.string().min(6, "Password must be at least 6 characters"),

  repeatPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
}).refine((values) => values.password === values.repeatPassword, {
  message: "Passwords do not match",
  path: ["repeatPassword"],
});

export const updateUserSchema = z.object({
  _id: z.string().optional(),

  name: z.string().min(2, "Name is required"),

  email: z.string().email("Invalid email"),

  phone: z
    .string()
    .regex(/^\+?[1-9]\d{9,14}$/, "Invalid phone number")
    .optional()
    .or(z.literal("")),

  role: z.enum(["user", "admin"], {
    message: "Role is required",
  }),
});

export const createDashboardUserSchema = updateUserSchema.extend({
  password: z.string().min(6, "Password must be at least 6 characters"),

  repeatPassword: z.string().min(6, "Confirm password must be at least 6 characters"),
}).refine((values) => values.password === values.repeatPassword, {
  message: "Passwords do not match",
  path: ["repeatPassword"],
});

export const userSchema = updateUserSchema;

export const signInSchema = z.object({
  email: z.string().email("Invalid email"),

  //   phone: z.string().regex(/^\+?[1-9]\d{9,14}$/, "Invalid phone number"),

  password: z.string().min(6, "Password must be at least 6 characters"),
});

const currentYear = new Date().getFullYear();

export const carSchema = z.object({
  name: z.string().min(2, "Car name must be at least 2 characters"),

  type: z.string().min(2, "Car type is required"),

  year: z
    .number()
    .int("Year must be a whole number")
    .min(1886, "Year must be 1886 or later")
    .max(currentYear + 1, "Year cannot be more than 1 year in the future"),

  seats: z
    .number()
    .int("Seats must be a whole number")
    .min(1, "Car must have at least 1 seat")
    .max(60, "Seats cannot exceed 60"),

  fuel: z.string().min(2, "Fuel type is required"),

  transmission: z.string().min(2, "Transmission is required"),

  location: z.string().min(2, "Location is required"),

  pricePerDay: z.number().positive("Price per day must be greater than 0"),

  rating: z
    .number()
    .min(0, "Rating cannot be less than 0")
    .max(5, "Rating cannot be greater than 5")
    .optional(),

  available: z.boolean(),

  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(1000, "Description cannot exceed 1000 characters"),

  images: z
    .array(z.string().url("Image must be a valid URL"))
    .min(1, "At least 1 image is required"),
});
