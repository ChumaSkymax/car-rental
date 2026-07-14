import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
    },

    name: { type: String, required: true },

    email: {
      type: String,
      unique: true,
    },

    phone: { type: String },

    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
  },
  {
    timestamps: true,
  },
);

const User = models.User || model("User", UserSchema, "users");

export default User;
