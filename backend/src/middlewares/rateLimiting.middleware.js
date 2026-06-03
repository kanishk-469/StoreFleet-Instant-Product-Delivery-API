import rateLimit from "express-rate-limit";

const otpRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 3,
  message: {
    success: false,
    message: "To many OTP requests...Please try again layer",
  },
});

export default otpRateLimiter;
