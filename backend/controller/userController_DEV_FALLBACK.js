// DEVELOPMENT WRAPPER for userController.js
// This adds fallback to dev mode when MongoDB is unavailable
// 
// Instructions: Replace the original login function in userController.js with this one

import { devLogin } from "../utils/devHelper.js";

export const login_WITH_DEV_FALLBACK = catchAsyncErrors(async (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new ErrorHandler("Provide Email And Password!", 400));
  }

  try {
    // Try to connect to MongoDB
    const user = await User.findOne({ email }).select("+password").maxTimeMS(3000);
    
    if (!user) {
      return next(new ErrorHandler("Invalid Email Or Password!", 404));
    }

    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
      return next(new ErrorHandler("Invalid Email Or Password", 401));
    }

    generateToken(user, "Login Successfully!", 200, res);
  } catch (dbError) {
    // MongoDB is unavailable - fall back to dev mode
    console.warn("⚠️  Database unavailable, using DEV MODE");
    console.warn("Error:", dbError.message);

    const devResult = devLogin(email, password);

    if (devResult.success) {
      // Set token cookie and return response
      res.status(200).cookie("token", devResult.token, {
        httpOnly: true,
        expires: new Date(Date.now() + process.env.COOKIE_EXPIRE * 24 * 60 * 60 * 1000),
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      }).json({
        success: true,
        message: "Login Successfully (Dev Mode)!",
        user: devResult.user,
      });
    } else {
      return next(new ErrorHandler(devResult.message, 401));
    }
  }
});
