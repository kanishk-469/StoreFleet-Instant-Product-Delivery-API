import mongoose from "mongoose";
import OrderModel from "./order.schema.js";
import ProductModel from "../../product/model/product.schema.js";
import { ApplicationError } from "../../../custom-error-handler/ApplicationError.js";

const { ObjectId } = mongoose.Types;

/*
When a new order is placed:
1. You create an order document (in the orders collection).

2. You must also decrease product stock in your products collection.

If either of those operations fails midway (say the product update fails 
after the order saves), you’d end up with inconsistent data:

* An order that exists,

* But product stock not updated.

MongoDB transactions let you treat multiple operations as a single atomic 
unit—either all succeed or all fail and rollback.

Multiple mongoDB operations can put into a single atomic unit using Transaction concept of MongoDB

Both creating the order and updating product stock atomically shown below >> function createNewOrderRepoo(){}.
*/

/*
export const createNewOrderRepoo = async (data) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // 1 Create new order inside transaction
    const newOrder = await OrderModel.create([data], { session });
    const order = newOrder[0];

    // 2 Loop through ordered items and update product stock
    for (const item of data.orderedItems) {
      const product = await ProductModel.findById(item.product).session(
        session
      );

      if (!product) {
        throw new Error(`Product not found: ${item.product}`);
      }

      // If stock not enough, rollback
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}`);
      }

      product.stock -= item.quantity;
      await product.save({ session });
    }

    // 3 Commit transaction (make all changes permanent)
    await session.commitTransaction();
    session.endSession();

    return order;
  } catch (err) {
    // 4️ Rollback transaction if anything fails
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};
*/

export const createNewOrderRepo = async (data, next) => {
  // Write your code here for placing a new order
  // Also i need to subtract the stock from the products collection
  //Without using Transaction concept for data consistency

  // Step 1: Validate stock availability for all products first
  for (const item of data.orderedItems) {
    const product = await ProductModel.findById(item.product);

    if (!product) {
      return next(
        new ApplicationError(404, `Product not found for ID: ${item.product}`)
      );
    }

    if (product.stock === 0) {
      return next(
        new ApplicationError(400, `Product "${product.name}" is out of stock!`)
      );
    }

    if (product.stock < item.quantity) {
      return next(
        new ApplicationError(
          400,
          `Only ${product.stock} unit(s) of "${product.name}" left in stock. Please adjust your quantity.`
        )
      );
    }
  }

  // Step 2: All checks passed → create the order
  const newOrder = await OrderModel.create(data);

  // Step 3: Reduce stock for each product
  for (const item of data.orderedItems) {
    const product = await ProductModel.findById(item.product);

    // Deduct quantity
    product.stock -= item.quantity;

    // Prevent negative values just in case
    if (product.stock < 0) product.stock = 0;

    await product.save();
  }

  // Step 4: Return new order
  return newOrder;
};

export async function getSingleOrderRepo(userId) {
  const singleOrder = await OrderModel.find({
    user: new ObjectId(userId),
  })
    .select(
      "shippingInfo paymentInfo orderedItems orderNumber paidAt totalPrice orderStatus -_id"
    )
    .limit(1) //Limit to one document (latest)
    .sort({ createdAt: -1 }); //Sort by most recent first

  return singleOrder;
}

export const myOrdersRepo = async (userId) => {
  // console.log(userId);
  return await OrderModel.find({ user: new ObjectId(userId) });
};

export const allPlacedOrdersRepo = async () => {
  return await OrderModel.find({});
};

export const updateOrderStatusRepo = async (details) => {
  return await OrderModel.findOneAndUpdate(
    { orderNumber: details.orderNumber },
    { orderStatus: details.orderStatus },
    { new: true } // returns the updated document
  );
};
