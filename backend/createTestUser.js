// Quick test registration helper
// Run: node createTestUser.js from the backend folder
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { User } from "./models/userSchema.js";

dotenv.config({ path: "./config/config.env" });

const createTestUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_PERSONAL_PORTFOLIO",
    });
    console.log("Connected to MongoDB");

    // Check if user already exists
    const existingUser = await User.findOne({ email: "admin@test.com" });
    if (existingUser) {
      console.log("Test user already exists!");
      process.exit(0);
    }

    // Create test user (note: avatar and resume are required in the schema)
    const testUser = await User.create({
      fullName: "Test Admin",
      email: "admin@test.com",
      phone: "1234567890",
      aboutMe: "Test admin account for local development",
      password: "testpass123", // Will be hashed by the schema pre-save hook
      portfolioURL: "https://example.com",
      githubURL: "https://github.com",
      instagramURL: "https://instagram.com",
      twitterURL: "https://twitter.com",
      facebookURL: "https://facebook.com",
      linkedInURL: "https://linkedin.com",
      avatar: {
        public_id: "test_avatar_public_id",
        url: "https://via.placeholder.com/150",
      },
      resume: {
        public_id: "test_resume_public_id",
        url: "https://via.placeholder.com/resume.pdf",
      },
    });

    console.log("✅ Test user created successfully!");
    console.log("📧 Email: admin@test.com");
    console.log("🔐 Password: testpass123");
    console.log("\nYou can now log in with these credentials.");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating test user:", error.message);
    process.exit(1);
  }
};

createTestUser();
