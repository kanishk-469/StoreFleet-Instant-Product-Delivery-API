import { body, validationResult } from "express-validator";

/*

npm i express-validator, a module which helps 
put validation on form data like name, email , password , 
image(with custom() method ) , number etc.. 
use as middleware 

*/
//Default value type="register" has passed as parameter
export const validateUser = (type = "register") => {
  let validations = [];

  validations.push(
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email format")
      .normalizeEmail(),
    // Password validation
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters")
      .matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])/)
      .withMessage("Password must contain letter, number and special character")
  );

  if (type === "register") {
    validations.push(
      body("name")
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 4 })
        .withMessage("Name must have atleat 2 characters"),
      // Role validation
      body("role")
        .notEmpty()
        .withMessage("User type is required")
        .isIn(["customer", "admin"])
        .withMessage("Invalid user type")
    );
  }

  return [
    ...validations,

    // Final validation handler middleware
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(422).json({ errors: errors.array() });
      }
      next();
    },
  ];
};
