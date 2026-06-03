// Please don't change the pre-written code
// Import the necessary modules here

import {
  createNewOrderRepo,
  getSingleOrderRepo,
  myOrdersRepo,
  allPlacedOrdersRepo,
  updateOrderStatusRepo,
} from "../model/order.repository.js";
import { ApplicationError } from "../../../custom-error-handler/ApplicationError.js";
import { sendOrderEmail } from "../../../utils/emails/orderMail.js";

export const createNewOrder = async (req, res, next) => {
  //  code for placing a new order
  //retrieve all details first from request body
  try {
    const orderedItemsDetails = req.body;
    console.log("Inside create new order function:", orderedItemsDetails);

    orderedItemsDetails.user = req.userId;

    orderedItemsDetails.paidAt = new Date().toLocaleString();

    const placedOrder = await createNewOrderRepo(orderedItemsDetails, next);

    //Implement sendOrderMail function when successfully order placed
    await sendOrderEmail(req.user, orderedItemsDetails);

    res.status(201).json({
      success: true,
      message:
        "Thank you! Please check your Mail! Your order has been placed successfully and will be delivered soon.",
      order: placedOrder,
    });
  } catch (err) {
    console.error("Error on Placing New Order:", err);
    return next(
      new ApplicationError(500, "Placing order couldn't be possible..!")
    );
  }
};

export const getSingleOrder = async (req, res, next) => {
  try {
    const userId = req.params.userId;

    const singleOrder = await getSingleOrderRepo(userId);

    if (singleOrder.length === 0) {
      return next(new ApplicationError(400, "Order not found..!"));
    }
    res.status(200).json({
      success: true,
      message: "Order found Successfully..!",
      singleOrderDetail: singleOrder,
    });
  } catch (err) {
    console.error("Error on getting single order", err);
    return next(
      new ApplicationError(500, "Getting Single Order not possible..!")
    );
  }
};

export const myOrders = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const myAllOrders = await myOrdersRepo(userId);

    if (myAllOrders.length === 0) {
      return next(new ApplicationError(400, "No Orders found..!"));
    }

    res.status(200).json({
      success: true,
      message: "All order details fetched successfully.!",
      allOrders: myAllOrders,
    });
  } catch (err) {
    console.error("Error in getting all Orders ", err);
    return next(
      new ApplicationError(500, "Getting all orders are not possible..!")
    );
  }
};

export const allPlacedOrders = async (req, res, next) => {
  try {
    const allOrders = await allPlacedOrdersRepo();

    res.status(200).json({
      success: true,
      message: "All Placed Orders fetched successfully",
      allPlacedOrders: allOrders,
    });
  } catch (err) {
    console.error("Error fetching all placed orders:", err);
    return next(
      new ApplicationError(500, "Fetching all placed orders. not possible..!")
    );
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const { orderNumber, orderStatus } = req.body;
    console.log("Updating Order:", orderNumber, "→", orderStatus);

    // Validate input
    if (!orderNumber || !orderStatus) {
      return next(
        new ApplicationError(
          400,
          "Both orderNumber and orderStatus are required."
        )
      );
    }

    const updatedOrder = await updateOrderStatusRepo({
      orderNumber,
      orderStatus,
    });

    if (!updatedOrder) {
      return next(
        new ApplicationError(404, "Order not found with this order number.")
      );
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      updatedOrder,
    });
  } catch (err) {
    console.error("Error updating order status:");
    return next(new ApplicationError(500, "Failed to update order status."));
  }
};
