import mongoose from "mongoose";
import validator from "validator";
// import bcrypt from "bcryptjs";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "user name is required"],
      maxLength: [30, "user name can't exceed 30 characters"],
      minLength: [2, "name should have atleast 2 charcters"],
    },
    phoneNumber: {
      type: String,
      unique: true,
    },

    isPhoneVerified: {
      type: Boolean,
      default: false,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    email: {
      type: String,
      required: [true, "user email is required"],
      unique: true,
      validate: [validator.isEmail, "pls enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Please enter your password"],
      select: true,
    },
    profileImg: {
      public_id: {
        type: String,
        required: true,
        default: "1234567890",
      },
      url: {
        type: String,
        required: true,
        default: "this is dummy avatar url",
      },
    },
    role: {
      type: String,
      default: "customer",
      enum: ["customer", "admin", "seller"],
    },
    refreshTokens: [
      {
        token: String,
        createdAt: {
          type: Date,
          default: Date.now(),
        },
      },
    ],
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    isActive: { type: Boolean, default: true },
    isVerified: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

/// we have added middleware before save operation on mongodb database using 1 of 2 hooks pre a
// nd post of mongoose
// first parameter is operation , means on what operation this middleware executed,
//second is function which i want to execute before this operation .pre("save", function)
userSchema.pre("save", async function (next) {
  //  hash user password before saving using bcrypt
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// JWT Token
userSchema.methods.getJWTToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_Secret, {
    expiresIn: process.env.JWT_Expire,
  });
};
// user password compare
userSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// generatePasswordResetToken
userSchema.methods.getResetPasswordToken = async function () {
  const resetToken = crypto.randomBytes(20).toString("hex");

  // hashing and updating user resetPasswordToken
  this.resetPasswordToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  this.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

  return resetToken;
};

const UserModel = mongoose.model("User", userSchema);
export default UserModel;
