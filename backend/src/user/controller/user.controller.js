// Please don't change the pre-written code
// Import the necessary modules here

import { sendPasswordResetEmail } from "../../../utils/emails/passwordReset.js";
import { sendWelcomeEmail } from "../../../utils/emails/welcomeMail.js";
import { ErrorHandler } from "../../../utils/errorHandler.js";
import { sendToken } from "../../../utils/sendToken.js";
import {
  createNewUserRepo,
  deleteUserRepo,
  findUserRepo,
  getAllUsersRepo,
  updateUserProfileRepo,
  updateUserRoleAndProfileRepo,
  findUserForPasswordResetRepo,
} from "../models/user.repository.js";
import crypto from "crypto";

export const createNewUser = async (req, res, next) => {
  const { name, email, password } = req.body;
  try {
    const newUser = await createNewUserRepo(req.body);

    await sendToken(newUser, res, 200);

    // Implement sendWelcomeEmail function to send welcome message
    await sendWelcomeEmail(newUser);
  } catch (err) {
    //  handle error for duplicate email
    console.log(err);
    if (err.code === 11000) {
      return res.json({
        success: false,
        message: "Email is already registered..!",
      });
    }
    return next(new ErrorHandler(400, err));
  }
};

export const userLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(new ErrorHandler(400, "please enter email/password"));
    }
    const user = await findUserRepo({ email }, true);
    if (!user) {
      return next(
        new ErrorHandler(401, "user not found! register yourself now!!")
      );
    }
    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      return next(new ErrorHandler(401, "Invalid email or passswor!"));
    }
    await sendToken(user, res, 200);
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const logoutUser = async (req, res, next) => {
  res
    .status(200)
    .cookie("token", null, {
      expires: new Date(Date.now()),
      httpOnly: true,
    })
    .json({ success: true, msg: "logout successful" });
};

export const forgetPassword = async (req, res, next) => {
  // Implement feature for forget password
  let user;
  try {
    const { email } = req.body;
    console.log(email);
    if (!email) {
      return next(new ErrorHandler(400, "please enter email/password"));
    }

    //Find user in DB
    const user = await findUserRepo({ email }, true);
    if (!user) {
      return next(
        new ErrorHandler(401, "user not found! register yourself now!!")
      );
    }

    // 2️⃣ Generate reset token (using schema method)
    const resetToken = user.getResetPasswordToken();

    // Save user with the new reset token + expiry
    await user.save({ validateBeforeSave: false });

    // Create reset password URL
    const resetUrl = `${req.protocol}://${req.get(
      "host"
    )}/api/storefleet/user/password/reset/${resetToken}`;

    // Send email
    await sendPasswordResetEmail(user, resetUrl);

    res.status(200).json({
      success: true,
      message: `Password reset email send to ${user.email}`,
    });
  } catch (err) {
    console.error("Error in forgetPassword:", err);

    // If something goes wrong (like sending email failed)
    if (user) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });
    }

    return next(new ErrorHandler(500, "Email could not be sent..!"));
  }
};

export const resetUserPassword = async (req, res, next) => {
  // Implement feature for reset password
  try {
    // console.log(
    //   "token is comming from User at  resetUserPassword",
    //   req.params.token
    // );
    const { password, confirmPassword } = req.body;

    //Hash the token from URL to compare with DB
    // const resetPasswordToken = crypto
    //   .createHash("sha256")
    //   .update(req.params.token)
    //   .digest("hex");
    // console.log("value of  resetPasswordToken ", resetPasswordToken);

    const user = await findUserForPasswordResetRepo(req.params.token);
    // console.log("Inside resetPasswordToken function", user);
    if (!user) {
      return next(
        new ErrorHandler(400, "Reset Password Token is invalid or expired")
      );
    }

    if (password !== confirmPassword) {
      return next(new ErrorHandler(400, "Password do not match..!!!"));
    }

    //Update password and clear reset fields
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    //Automatically log the user in
    await sendToken(user, res, 200);

    // res.status(200).json({
    //   success: true,
    //   message: `Password reset is successfull..!!`,
    // });
  } catch (err) {
    console.error("Error in resetUserPasswod", err);
    return next(new ErrorHandler(500, "Error resetting password.!"));
  }
};

export const getUserDetails = async (req, res, next) => {
  try {
    const userDetails = await findUserRepo({ _id: req.user._id });
    res.status(200).json({ success: true, userDetails });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const updatePassword = async (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  try {
    if (!currentPassword) {
      return next(new ErrorHandler(401, "pls enter current password"));
    }

    const user = await findUserRepo({ _id: req.user._id }, true);
    const passwordMatch = await user.comparePassword(currentPassword);
    if (!passwordMatch) {
      return next(new ErrorHandler(401, "Incorrect current password!"));
    }

    if (!newPassword || newPassword !== confirmPassword) {
      return next(
        new ErrorHandler(401, "mismatch new password and confirm password!")
      );
    }

    user.password = newPassword;
    await user.save();
    await sendToken(user, res, 200);
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const updateUserProfile = async (req, res, next) => {
  const { name, email } = req.body;
  try {
    const updatedUserDetails = await updateUserProfileRepo(req.user._id, {
      name,
      email,
    });
    res.status(201).json({ success: true, updatedUserDetails });
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

// admin controllers
export const getAllUsers = async (req, res, next) => {
  try {
    const allUsers = await getAllUsersRepo();
    res.status(200).json({ success: true, allUsers });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const getUserDetailsForAdmin = async (req, res, next) => {
  try {
    const userDetails = await findUserRepo({ _id: req.params.id });
    if (!userDetails) {
      return res
        .status(400)
        .json({ success: false, msg: "no user found with provided id" });
    }
    res.status(200).json({ success: true, userDetails });
  } catch (error) {
    return next(new ErrorHandler(500, error));
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const deletedUser = await deleteUserRepo(req.params.id);
    if (!deletedUser) {
      return res
        .status(400)
        .json({ success: false, msg: "no user found with provided id" });
    }

    res
      .status(200)
      .json({ success: true, msg: "user deleted successfully", deletedUser });
  } catch (error) {
    return next(new ErrorHandler(400, error));
  }
};

export const updateUserProfileAndRole = async (req, res, next) => {
  // Write your code here for updating the roles of other users by admin

  try {
    const { name, email, role } = req.body;
    const userId = req.user._id;
    // console.log(name, email, role);
    // console.log(userId);

    const user = await findUserRepo({ _id: userId });

    if (!user) {
      return next(new ErrorHandler(400, "User not Found..!"));
    }
    // console.log("Inside updateUserProfileAndRole function", user);

    const updatedUserRoleDetails = await updateUserRoleAndProfileRepo(userId, {
      name,
      email,
      role,
    });

    res.status(201).json({
      success: true,
      message: "User role updated successfully..!",
      details: updatedUserRoleDetails,
    });
  } catch (err) {
    console.error("Error in updateUserProfileAndRole", err);
    return next(new ErrorHandler(500, err));
  }
};
