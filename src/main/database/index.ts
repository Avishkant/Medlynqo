import { PrismaClient } from "@prisma/client";
import path from "path";
import { app } from "electron";

// Initialize Prisma Client
const dbPath = path.join(app.getPath("userData"), "medlynqo.db");

// Update DATABASE_URL for SQLite
process.env.DATABASE_URL = `file:${dbPath}`;

export const prisma = new PrismaClient({
  log:
    process.env.NODE_ENV === "development"
      ? ["query", "error", "warn"]
      : ["error"],
});

// Initialize database connection
export async function initDatabase() {
  try {
    await prisma.$connect();
    console.log("Database connected successfully");

    // Create default admin user if not exists
    await createDefaultUser();
  } catch (error) {
    console.error("Database connection failed:", error);
    throw error;
  }
}

async function createDefaultUser() {
  const bcrypt = require("bcryptjs");

  const adminExists = await prisma.user.findFirst({
    where: { role: "admin" },
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("admin123", 10);
    await prisma.user.create({
      data: {
        username: "admin",
        email: "admin@medlynqo.com",
        passwordHash: hashedPassword,
        role: "admin",
      },
    });
    console.log("Default admin user created: admin/admin123");
  }
}

// Cleanup on app quit
app.on("before-quit", async () => {
  await prisma.$disconnect();
});
