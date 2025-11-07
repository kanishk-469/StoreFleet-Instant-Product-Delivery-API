import express from "express";
import {
  createNewOrder,
  getSingleOrder,
  myOrders,
  allPlacedOrders,
  updateOrderStatus,
} from "../controllers/order.controller.js";
import { auth, authByUserRole } from "../../../middlewares/auth.js";

const router = express.Router();

router.route("/new").post(auth, createNewOrder);

router.route("/:userId").get(auth, getSingleOrder);

router.route("/my/orders").get(auth, myOrders);

router
  .route("/orders/placed")
  .get(auth, authByUserRole(["admin"]), allPlacedOrders);

router.route("/update").put(auth, authByUserRole(["admin"]), updateOrderStatus);
export default router;
