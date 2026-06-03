import "./env.js";
import express from "express";
import cors from "cors";

import productRoute from "./src/features/product/routes/product.routes.js";
import { errorHandlerMiddleware } from "./src/middlewares/errorHandlerMiddleware.js";
import userRoute from "./src/features/user/routes/user.routes.js";

import cookieParser from "cookie-parser";
// import bodyParser from "body-parser";

import orderRoute from "./src/features/order/routes/order.routes.js";
import authRouter from "./src/features/auth-email-otp/auth.routes.js";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./src/config/swagger.js";
import authMobileRouter from "./src/features/auth-mobile-otp/authMobile.routes.js";

const app = express();

/*Need to add at APPLICATION LEVEL MIDDLEWARE, npm i body-parser, external module
to handle POST request, parse Postman(client) body data and populate to req.body on server*/
// app.use(bodyParser.json()); /* I can use in-built module express.json()*/
app.use(express.json());

/////implemented cors browser security policy
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "DELETE", "PUT", "PATCH"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/// Version v22.11.0 assert keyword is not working, that's why i have used fs module
/*Also create API Documentation*/
/*Using swagger(OpenAPI Specification Standard) tool which help us to document our APIs 
for API's clients/consumers , so that they can understand how to use API to get result*/
/*use npm i swagger-ui-express also refer:- https://swagger.io/docs/, 
version 2.0 >> https://swagger.io/docs/specification/v2_0/basic-structure/ 
version 3.0 >> https://swagger.io/docs/specification/v3_0/basic-structure/
this swagger-ui-express generate a UI, based on swagger.json file */
// const apiDocs = JSON.parse(fs.readFileSync("./swaggerV3.json", "utf8"));
// console.log(typeof apiDocs);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use(cookieParser());

////Secure header from attack
app.use(helmet());

//////morgan for Log details
app.use(morgan("dev")); // it gives on console ex:>> POST /api/auth-otp/send-otp 200 69.439 ms - 63

// configure routes

////For all request related to product, redirected to product routes
///http://localhost:3000/api/storefleet/product
app.use("/api/storefleet/product", productRoute);

/////For all request related to OTP Auth send-otp and verify-otp routes
///http://localhost:3000/api/storefleet/auth-otp
app.use("/api/storefleet/auth-email-otp", authRouter);

/////For all request related to OTP Auth send-otp and verify-otp routes
///http://localhost:3000/api/storefleet/auth-mobile-otp
app.use("/api/storefleet/auth-mobile-otp", authMobileRouter);

//For all request related to user, redirect to user routes
//http://localhost:3000/api/storefleet/user
app.use("/api/storefleet/user", userRoute);

//For all request related to order, redirect to order routes
//http://localhost:3000/api/storefleet/order
app.use("/api/storefleet/order", orderRoute);

// errorHandlerMiddleware , App level error handler
/*How do we create a error handler at application level?? , 
for this, express has special middleware which is slightly different from other middleware, 
shown below:-*/
/*Handle all errors either from controller or model or anywhere, at Application Level/
Entry point. Error Handler Middleware, should be at Last position*/
/* SABKA BAAP HAI*/
//////Express has provided this Error Handler Middleware, should be at Last position
app.use(errorHandlerMiddleware);

////Last position where non of the above path matches, we need to send response, "Resource not found"
/// Basically "API Not Found"
///Middleware to handle 404 requests.(path mismatched)
app.use((req, res) => {
  res
    .status(404)
    // .send(
    //   "API Not Found!! Please check our documentation for more information at URL:localhost:1010/api-docs"
    // );
    .json({
      success: false,
      error: `Invalid Path ${req.originalUrl}`,
      message:
        "API Not Found!! Please check our documentation for more information at URL:localhost:3000/api-docs",
    });
});

export default app;
