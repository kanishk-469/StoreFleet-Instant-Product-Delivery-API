import mongoose from "mongoose";
// import userSchema from "../user/user.schema.js";
import UserModel from "../user/model/user.schema.js";
import crypto from "crypto";
import bcrypt from "bcrypt";
import redisClient from "../../config/redis.js";
import sendMail from "../../utils/emails/sendMail.js";

// const UserModel = mongoose.model("user", userSchema);
/*
Mobile Number
      ↓
Generate OTP
      ↓
Hash OTP
      ↓
Store in Redis
      ↓
Send SMS (use MSG91 cloud communation API) allows send SMS,EMAIL,WHATSAPP,OTP(AUTHENTICATION) etc
      ↓
Verify OTP
      ↓
Mark Mobile Verified
*/

class AuthController {
  async sendOtp(req, res, next) {
    try {
      const { email } = req.body;

      const user = await UserModel.findOne({ email: email });
      console.log(user);

      if (!user) {
        return res
          .status(404)
          .json({ success: false, message: "User not found..!" });
      }

      if (!user.isActive) {
        return res
          .status(400)
          .json({ success: false, message: "User is not active..!" });
      }

      if (user.isBlocked) {
        return res
          .status(400)
          .json({ success: false, message: "User is Blocked..!" });
      }

      const existingOtp = await redisClient.get(`otp${email}`);

      if (existingOtp) {
        return res.status(429).json({
          success: false,
          message: "OTP already sent. Please wait before requesting another.",
        });
      }

      /////generate OTP using Math.random, otp returned looks like 564553
      // const otp = Math.floor(100000 + Math.random() * 900000).toString();

      ///production grade approach, more secured otp it generates
      const otp = crypto.randomInt(100000, 999999).toString();

      /////hasg otp using bcrypt library
      const hashedOtp = await bcrypt.hash(otp, 10);

      ////use redis to store hashedOtp in in-memory WITH EXPIRY (FASTER, auto expiry, temporary data)
      //now set up redisClient inside config folder , redis.js,then run redis server, brew services start redis
      await redisClient.set(`otp:${email}`, hashedOtp, { EX: 300 }); //FOR 5 MINUTES

      ///store attempts count
      await redisClient.set(`otp_attempts:${email}`, 0, { EX: 300 });

      ////Can store OTP Metadata , useful for analytics
      /*
      ex:-
      otp:user@gmail.com
      otp_attempts:user@gmail.com
      otp_created:user@gmail.com
      */

      ////Now send OTP TO Email using Nodemailer package
      const html = `<h1>StoreFleet Verification Code</h1>
      <h1>Your otp is: ${otp}</h1> 
      <p>This OTP will expire in 5 minutes.</p>`;

      const subject = "OTP VERIFICATION";

      await sendMail({ email, subject, html });

      console.log(otp);

      return res
        .status(200)
        .json({ success: true, message: "OTP sent successfully to your mail" });
    } catch (err) {
      console.log(err);
      next(err);
    }
  }

  async verifyOtp(req, res, next) {
    try {
      const { email, otp } = req.body;
      console.log(email, otp);

      if (!email || !otp) {
        return res.status(400).json({
          success: false,
          message: "Email and Otp are required..!",
        });
      }

      /////get otp from redis cache
      const storedOtp = await redisClient.get(`otp:${email}`);

      if (!storedOtp) {
        return res.status(400).json({
          success: false,
          message: "OTP got expired or not found",
        });
      }

      ////get otp attempts count
      let attempts = await redisClient.get(`otp_attempts:${email}`);

      attempts = Number(attempts);

      ///Check the number of attempts  // Max Attempts
      if (attempts >= 5) {
        await redisClient.del(`otp:${email}`);

        return res
          .status(429)
          .json({ success: false, message: "Maxx OTP attempt exceeded" });
      }

      ///Now compare using bcypt compare function
      const isMatch = await bcrypt.compare(otp, storedOtp);

      if (!isMatch) {
        await redisClient.incr(`otp_attempts:${email}`);

        return res.status(400).json({ success: true, message: "Invalid OTP" });
      }

      ///Delete OTP after success
      await redisClient.del(`otp:${email}`);

      await redisClient.del(`otp_attempts:${email}`);

      ///after successful verification change status isVerified to true
      const user = await UserModel.findOne({ email: email });

      await UserModel.findByIdAndUpdate(user._id, {
        isVerified: true,
      });

      return res.status(200).json({
        success: true,
        message: "OTP VERIFIED SUCCESFULLY",
      });
    } catch (err) {
      console.log(err);
      next(err);
    }
  }
}

export default AuthController;
