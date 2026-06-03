import express from "express";
import {
  createNewOrder,
  getSingleOrder,
  myOrders,
  allPlacedOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import jwtAuthMiddleware, {
  authByUserRole,
} from "../../../middlewares/jwtAuth.middleware.js";

const router = express.Router();

router.route("/new").post(jwtAuthMiddleware, createNewOrder);

router.route("/:userId").get(jwtAuthMiddleware, getSingleOrder);

router.route("/my/orders").get(jwtAuthMiddleware, myOrders);

router
  .route("/orders/placed")
  .get(jwtAuthMiddleware, authByUserRole(["admin"]), allPlacedOrders);

router
  .route("/update")
  .put(jwtAuthMiddleware, authByUserRole(["admin"]), updateOrderStatus);
export default router;
