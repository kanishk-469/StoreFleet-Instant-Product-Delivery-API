import express from "express";
import AuthController from "./auth.controller.js";
// import otpRateLimiter from "../../middleware/rateLimiting.middleware.js";
import otpRateLimiter from "../../middlewares/rateLimiting.middleware.js";

const authRouter = express.Router();
const authController = new AuthController();

authRouter.post("/send-otp", otpRateLimiter, (req, res, next) =>
  authController.sendOtp(req, res, next)
);

authRouter.post("/verify-otp", (req, res, next) =>
  authController.verifyOtp(req, res, next)
);

export default authRouter;
