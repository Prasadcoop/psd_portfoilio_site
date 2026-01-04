// Development Mock User - No Database Required
// This allows you to test the login flow while we sort out MongoDB

const MOCK_USERS = {
  "admin@test.com": "testpass123",
  "user@example.com": "password123",
};

const MOCK_USER_DATA = {
  "admin@test.com": {
    _id: "507f1f77bcf86cd799439011",
    fullName: "Admin User",
    email: "admin@test.com",
    phone: "1234567890",
    aboutMe: "Test admin account",
    portfolioURL: "https://example.com",
    avatar: {
      public_id: "test",
      url: "https://via.placeholder.com/150",
    },
  },
};

export const mockLogin = (email, password) => {
  if (MOCK_USERS[email] && MOCK_USERS[email] === password) {
    return {
      success: true,
      user: MOCK_USER_DATA[email],
      message: "Login successful (dev mode)",
    };
  }
  return {
    success: false,
    message: "Invalid email or password",
  };
};

export const mockGetUser = (email) => {
  if (MOCK_USER_DATA[email]) {
    return {
      success: true,
      user: MOCK_USER_DATA[email],
    };
  }
  return {
    success: false,
    message: "User not found",
  };
};
