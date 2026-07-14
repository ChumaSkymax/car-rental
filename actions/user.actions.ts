"use server";

import dbConnect, { MONGODB_DB } from "@/database/mongodb";
import User from "@/database/models/user.model";
import { auth } from "@/lib/auth";
import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { success } from "zod";

type UserValues = {
  name: string;

  email: string;

  phone?: string;

  role?: "user" | "admin";
};

type CreateUserParams = UserValues & {
  userId: string;
};

type DashboardUserValues = UserValues & {
  password?: string;
  repeatPassword?: string;
};

export async function createUser({
  userId,
  name,
  email,
  phone,
  role,
}: CreateUserParams) {
  try {
    const db = await dbConnect();
    const databaseName = db.connection.db?.databaseName;

    if (databaseName !== MONGODB_DB) {
      throw new Error(`Connected to wrong database: ${databaseName}`);
    }

    const userExists = await User.findOne({
      $or: [{ userId }, { email }],
    }).lean();

    if (userExists) {
      return {
        success: false,
        error:
          userExists.userId === userId
            ? "User already exists"
            : "Email is already registered",
      };
    }

    const newUser = await User.create({
      userId,
      name,
      email,
      phone,
      role: role ?? "user",
    });

    return {
      success: true,
      user: {
        id: newUser._id.toString(),
        userId: newUser.userId,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
    };
  } catch (error: unknown) {
    console.error("Error creating user:", error);

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create user",
    };
  }
}

export async function createDashboardUser(values: DashboardUserValues) {
  try {
    const { name, email, phone, role, password, repeatPassword } = values;

    if (!password || password.length < 6) {
      return {
        success: false,
        error: "Password must be at least 6 characters",
      };
    }

    if (password !== repeatPassword) {
      return {
        success: false,
        error: "Passwords do not match",
      };
    }

    const db = await dbConnect();
    const databaseName = db.connection.db?.databaseName;

    if (databaseName !== MONGODB_DB) {
      throw new Error(`Connected to wrong database: ${databaseName}`);
    }

    const userExists = await User.findOne({ email }).lean();

    if (userExists) {
      return {
        success: false,
        error: "Email is already registered",
      };
    }

    const requestHeaders = await headers();
    const authResponse = await auth.api.signUpEmail({
      body: {
        email,
        name,
        password,
      },
      headers: requestHeaders,
    });

    const authUserId = authResponse.user.id;

    const newUser = await User.create({
      userId: authUserId,
      name,
      email,
      phone,
      role: role ?? "user",
    });

    revalidatePath("/dashboard/users");

    return {
      success: true,
      user: {
        id: newUser._id.toString(),
        userId: newUser.userId,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
      },
    };
  } catch (error: unknown) {
    console.error("Error creating dashboard user:", error);

    return {
      success: false,
      error:
        error instanceof Error
          ? error.message
          : "Failed to create dashboard user",
    };
  }
}

export async function updateUser(id: string, values: UserValues) {
  try {
    await requireAdmin();

    if (!isValidObjectId(id)) {
      throw new Error("Invalid user id");
    }

    await dbConnect();

    const userExists = await User.findById(id).lean();

    if (!userExists) {
      throw new Error(`User with id ${id} does not exist`);
    }

    // Block taking an email another account already owns.
    const emailTaken = await User.findOne({
      email: values.email,
      _id: { $ne: id },
    }).lean();

    if (emailTaken) {
      return {
        success: false,
        error: "Email is already registered",
      };
    }

    // Whitelist only the fields an admin may edit, so stray values (_id,
    // password, repeatPassword) carried by the form aren't written.
    const updatedUser = await User.findByIdAndUpdate(
      id,
      {
        name: values.name,
        email: values.email,
        phone: values.phone,
        role: values.role ?? "user",
      },
      {
        returnDocument: "after",
      },
    ).lean();

    revalidatePath("/dashboard/users");

    return {
      success: true,

      updatedUser: JSON.parse(JSON.stringify(updatedUser)),
    };
  } catch (error: unknown) {
    console.error("Error updating user:", error);

    return {
      success: false,

      error: error instanceof Error ? error.message : "Failed to update user",
    };
  }
}

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  await dbConnect();

  // Find the app's user record for this session — or create it on first sight.
  // This covers accounts that never went through the email sign-up flow (e.g.
  // Google sign-in), which otherwise have a session but no `User` document.
  // `$setOnInsert` only writes on creation, so existing records are untouched.
  const user = await User.findOneAndUpdate(
    { userId: session.user.id },
    {
      $setOnInsert: {
        userId: session.user.id,
        name: session.user.name,
        email: session.user.email,
        role: "user",
      },
    },
    { returnDocument: "after", upsert: true, setDefaultsOnInsert: true },
  ).lean();

  return JSON.parse(JSON.stringify(user));
}

// Ensures the caller is a signed-in admin. Throws otherwise so callers can
// handle authorization failures in their existing try/catch blocks.
async function requireAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    throw new Error("Not authenticated");
  }

  await dbConnect();
  const currentUser = await User.findOne({ userId: session.user.id }).lean();

  if (currentUser?.role !== "admin") {
    throw new Error("Not authorized");
  }

  return currentUser;
}

// get all users

type GetAllUsersParams = {
  page?: number;
  limit?: number;
  search?: string;
  role?: "user" | "admin";
};

export async function getAllUsers({
  page = 1,
  limit = 10,
  search = "",
  role,
}: GetAllUsersParams = {}) {
  try {
    await requireAdmin();

    // Build the filter from the optional search/role inputs.
    const filter: Record<string, unknown> = {};

    if (role) {
      filter.role = role;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    // Clamp the pagination inputs so a caller can't request an unbounded page.
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    const safePage = Math.max(page, 1);
    const skip = (safePage - 1) * safeLimit;

    // Run the page query and the total count in parallel.
    const [users, total] = await Promise.all([
      User.find(filter)
        .select("userId name email phone role createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(safeLimit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return {
      success: true as const,
      users: JSON.parse(JSON.stringify(users)),
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.max(1, Math.ceil(total / safeLimit)),
      },
    };
  } catch (error: unknown) {
    console.error("Error fetching users:", error);

    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch users",
    };
  }
}

export async function getUserById(id: string) {
  try {
    await requireAdmin();

    if (!isValidObjectId(id)) {
      return { success: false as const, error: "Invalid user id" };
    }

    await dbConnect();
    const user = await User.findById(id)
      .select("userId name email phone role")
      .lean();

    if (!user) {
      return { success: false as const, error: "User not found" };
    }

    return {
      success: true as const,
      user: JSON.parse(JSON.stringify(user)),
    };
  } catch (error: unknown) {
    console.error("Error fetching user:", error);

    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Failed to fetch user",
    };
  }
}

export async function deleteUser(userId: string) {
  try {
    if (!isValidObjectId) {
      return {
        success: false as const,
        error: "Invalid user id",
      };
    }

    await dbConnect();

    const userExists = await User.findOne({
      _id: userId,
    });
    if (!userExists) {
      return {
        success: false,
        error: "User not exits",
      };
    }

    const deletedUser = await User.findByIdAndDelete({
      _id: userId,
    });

    if (!deletedUser) {
      return { success: false, error: "User not found" };
    }

    revalidatePath("/dashboard/users");

    return {
      success: true,
    };
  } catch (error: unknown) {
    console.log("Error deleting user:", error);

    return {
      success: false as const,
      error: error instanceof Error ? error.message : "Unknown Error",
    };
  }
}
