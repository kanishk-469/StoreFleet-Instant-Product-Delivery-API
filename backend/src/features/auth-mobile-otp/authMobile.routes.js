import express from "express";

const authMobileRouter = express.Router();

authMobileRouter.post("/send-mobile-otp");
authMobileRouter.post("/verify-mobile-otp");

export default authMobileRouter;
