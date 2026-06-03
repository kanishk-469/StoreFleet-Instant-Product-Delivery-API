import jwt from "jsonwebtoken";
import { ApplicationError } from "../custom-error-handler/ApplicationError.js";
import UserModel from "../features/user/model/user.schema.js";

const jwtAuthMiddleware = (req, res, next) => {
  const authToken = req.header("authorization");

  //   console.log(authToken);

  if (!authToken) {
    return res
      .status(401)
      .json({ success: false, message: "Not Authorized..!" });
  }

  //3. check/verify if token is valid
  try {
    const payload = jwt.verify(authToken, process.env.JWT_ACCESS_SECRET);

    req.userId = payload.userId;
    req.role = payload.role;
  } catch (err) {
    console.log(err);
    return res.status(401).send("Unauthorized");
  }

  //5. call next middleware
  next();
};

export default jwtAuthMiddleware;

///old code
// export const auth = async (req, res, next) => {
//   const { token } = req.cookies;
//   if (!token) {
//     return next(new ApplicationError(401, "login to access this route!"));
//   }
//   const decodedData = await jwt.verify(token, process.env.JWT_Secret);
//   req.user = await UserModel.findById(decodedData.id);
//   next();
// };

export const authByUserRole = (roles) => {
  // fix this middleware for admin access only
  return async (req, res, next) => {
    // console.log("Inside authByUserRole", roles);

    console.log(req.role);
    // roles is expected to be an array like ['admin']
    if (!roles.includes(req.role)) {
      return next(
        new ApplicationError(
          403,
          `Role: ${req.role} is not allowed to access this resource`
        )
      );
    }

    next();
  };
};
