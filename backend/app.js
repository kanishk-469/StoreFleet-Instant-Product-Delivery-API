import express from "express";
import dotenv from "dotenv";
// import path from "path";

// const configPath = path.resolve("backend", "config", "uat.env");
// dotenv.config({ path: configPath });
dotenv.config();

import productRoutes from "./src/product/routes/product.routes.js";
import {
  errorHandlerMiddleware,
  handleUncaughtError,
} from "./middlewares/errorHandlerMiddleware.js";
import userRoutes from "./src/user/routes/user.routes.js";
import cookieParser from "cookie-parser";
import orderRoutes from "./src/order/routes/order.routes.js";
import bodyParser from "body-parser";

const app = express();
app.use(express.json());

/*Need to add at APPLICATION LEVEL MIDDLEWARE, npm i body-parser, external module
to handle POST request, parse Postman(client) body data and populate to req.body on server*/
app.use(bodyParser.json()); /* I can use in-built module express.json()*/

app.use(cookieParser());

// configure routes
app.use("/api/storefleet/product", productRoutes);
app.use("/api/storefleet/user", userRoutes);
app.use("/api/storefleet/order", orderRoutes);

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
