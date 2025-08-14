import { db } from "./db";
import { users } from "@shared/schema";
import bcrypt from "bcrypt";

async function seedDatabase() {
  try {
    // Create default admin user
    const hashedPassword = await bcrypt.hash("admin123", 10);
    
    await db.insert(users).values({
      username: "admin",
      email: "admin@langsapost.com",
      password: hashedPassword,
      fullName: "Administrator",
      role: "admin",
      isActive: true
    }).onConflictDoNothing();

    console.log("✅ Default admin user created:");
    console.log("Username: admin");
    console.log("Password: admin123");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  }
}

seedDatabase();