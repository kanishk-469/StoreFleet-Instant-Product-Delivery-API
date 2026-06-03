// import { ErrorHandler } from "../utils/errorHandler.js";

import mongoose, { mongo } from "mongoose";
import { ApplicationError } from "../custom-error-handler/ApplicationError.js";

export const errorHandlerMiddleware = (err, req, res, next) => {
  console.log(err);

  ////duplicate email error
  if (err.code === 11000) {
    return res
      .status(400)
      .json({ success: false, Email: "Email already exist" });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ Error: err.message });
  }

  //For Application Level ERROR
  //Now we need to check, instanceof is a keyword in JS, which tells us instance of this type
  if (err instanceof ApplicationError) {
    return res.status(err.code).json({
      success: false,
      message: err.message,
    });
  }

  //Also I can log those errors and store in logs or log file
  //Server Error, consistent response structure REST API Principle

  err.message = err.message || "Internal server error";
  err.statusCode = err.statusCode || 500;
  res.status(err.statusCode).json({ success: false, error: err.message });
};

// handling handleUncaughtError  Rejection
export const handleUncaughtError = () => {
  process.on("uncaughtException", (err) => {
    console.log(`Error: ${err}`);
    console.log("shutting down server bcz of uncaughtException");
  });
};
