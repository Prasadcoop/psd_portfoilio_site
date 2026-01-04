// Development Helper - Login without Database
// Use this to test the login flow when MongoDB is unavailable

import jwt from "jsonwebtoken";

// Mock user credentials for development
const DEV_USERS = {
  "admin@test.com": {
    _id: "507f1f77bcf86cd799439011",
    fullName: "Admin User",
    email: "admin@test.com",
    phone: "1234567890",
    aboutMe: "Test admin account for development",
    portfolioURL: "https://example.com",
    avatar: {
      public_id: "dev_avatar",
      url: "https://via.placeholder.com/150",
    },
  },
};

const DEV_PASSWORDS = {
  "admin@test.com": "testpass123",
};

/**
 * Development Login - No Database Required
 * Use when MongoDB is unavailable
 * 
 * Credentials:
 * Email: admin@test.com
 * Password: testpass123
 */
export const devLogin = (email, password) => {
  console.log("🔧 DEV MODE: Using mock login (no database)");

  if (!email || !password) {
    return {
      success: false,
      message: "Provide Email And Password!",
    };
  }

  if (DEV_PASSWORDS[email] && DEV_PASSWORDS[email] === password) {
    const user = DEV_USERS[email];
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "dev-secret-key",
      { expiresIn: process.env.JWT_EXPIRE || "7d" }
    );

    return {
      success: true,
      user,
      token,
      message: "Login Successfully (Dev Mode)!",
    };
  }

  return {
    success: false,
    message: "Invalid Email Or Password!",
  };
};

export const devGetUser = (email) => {
  console.log("🔧 DEV MODE: Fetching mock user");

  if (DEV_USERS[email]) {
    return {
      success: true,
      user: DEV_USERS[email],
    };
  }

  return {
    success: false,
    message: "User not found",
  };
};
