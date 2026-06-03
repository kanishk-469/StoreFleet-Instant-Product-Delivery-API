/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication & User Management APIs
 */

///Sign up (REGISTER USER)
/**
 * @swagger
 * /users/signup:
 *   post:
 *     summary: Register new user (Customer or Seller)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Kanishka Singh
 *               email:
 *                 type: string
 *                 example: kanishka@gmail.com
 *               password:
 *                 type: string
 *                 example: qwerty123
 *               role:
 *                 type: string
 *                 enum: [customer, seller]
 *                 example: customer
 *     responses:
 *       201:
 *         description: User registered successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 name:
 *                   type: string
 *                 email:
 *                   type: string
 *                 role:
 *                   type: string
 *       400:
 *         description: Invalid input data
 */

///Sign in (LOGIN USER)
/**
 * @swagger
 * /users/signin:
 *   post:
 *     summary: Login user and receive JWT token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: kanishka@gmail.com
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 role:
 *                   type: string
 *                 token:
 *                   type: string
 *       400:
 *         description: Incorrect credentials
 */

///reset password (PROTECTED ROUTE)
/**
 * @swagger
 * /users/resetPassword:
 *   put:
 *     summary: Reset password (Authenticated user only)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - newPassword
 *             properties:
 *               newPassword:
 *                 type: string
 *                 example: newStrongPassword123
 *     responses:
 *       200:
 *         description: Password reset successfully
 *       401:
 *         description: Unauthorized (Invalid or missing token)
 */

// Import the necessary modules here
import express from "express";
import {
  createNewUser,
  deleteUser,
  forgetPassword,
  getAllUsers,
  getUserDetails,
  getUserDetailsForAdmin,
  logoutAll,
  logoutUser,
  refreshToken,
  resetUserPassword,
  updatePassword,
  updateUserProfile,
  updateUserProfileAndRole,
  userLogin,
} from "../controller/user.controller.js";
import jwtAuthMiddleware, {
  authByUserRole,
} from "../../../middlewares/jwtAuth.middleware.js";
import { validateUser } from "../../../middlewares/inputValidation.middleware.js";

const router = express.Router();

// User POST Routes
router.route("/signup").post(validateUser(), createNewUser);
router.route("/login").post(validateUser("login"), userLogin);
router.route("/password/forget").post(forgetPassword);

////refresh token route
router.post("refresh-token", refreshToken);

// User PUT Routes
router.route("/password/reset/:token").put(resetUserPassword);
router.route("/password/update").put(jwtAuthMiddleware, updatePassword);
router.route("/profile/update").put(jwtAuthMiddleware, updateUserProfile);

// User GET Routes
router.route("/details").get(jwtAuthMiddleware, getUserDetails);
router.route("/logout").get(jwtAuthMiddleware, logoutUser);
router.route("/logout-all").post(jwtAuthMiddleware, logoutAll);

// Admin GET Routes
router
  .route("/admin/allusers")
  .get(jwtAuthMiddleware, authByUserRole(["admin"]), getAllUsers);
router
  .route("/admin/details/:id")
  .get(jwtAuthMiddleware, authByUserRole(["admin"]), getUserDetailsForAdmin);

// Admin DELETE Routes
router
  .route("/admin/delete/:id")
  .delete(jwtAuthMiddleware, authByUserRole(["admin"]), deleteUser);

// Admin PUT Routes
// Implement route for updating role of other users
// Write your code here
router
  .route("/admin/update/:userId")
  .put(jwtAuthMiddleware, authByUserRole(["admin"]), updateUserProfileAndRole);

export default router;
