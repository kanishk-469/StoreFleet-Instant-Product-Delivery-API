import mongoose from "mongoose";
import CounterModel from "../counter.schema.js";

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true }, // Auto increment field
  shippingInfo: {
    address: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
      default: "IN",
    },
    pincode: {
      type: Number,
      required: true,
    },
    phoneNumber: {
      type: Number,
      required: true,
    },
  },
  orderedItems: [
    {
      name: {
        type: String,
        required: true,
      },
      price: {
        type: Number,
        required: true,
      },
      quantity: {
        type: Number,
        required: true,
      },
      image: {
        type: String,
        required: true,
      },
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
      },
    },
  ],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  paymentInfo: {
    id: {
      type: String,
      required: true,
    },
    status: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  paidAt: {
    type: Date,
    required: true,
  },
  itemsPrice: {
    type: Number,
    default: 0,
    required: true,
  },
  taxPrice: {
    type: Number,
    default: 0,
    required: true,
  },
  shippingPrice: {
    type: Number,
    default: 0,
    required: true,
  },
  totalPrice: {
    type: Number,
    default: 0,
    required: true,
  },
  orderStatus: {
    type: String,
    required: true,
    default: "Processing",
  },
  deliveredAt: Date,
  createdAt: {
    type: Date,
    default: Date.now(),
  },
});

/// we have added middleware before save operation on mongodb database using 1 of 2 hooks pre a
// nd post of mongoose
// first parameter is operation , means on what operation this middleware executed,
//second is function which i want to execute before this operation .pre("save", function)
orderSchema.pre("save", async function (next) {
  if (this.isNew) {
    try {
      const counter = await CounterModel.findOneAndUpdate(
        { _id: "orderNumber" }, // Counter identifier
        { $inc: { seq: 1 } }, // increment seq value by 1
        { new: true, upsert: true } // create if missing
      );

      // Step 1: Get the new order sequence
      const sequenceNumber = counter.seq;

      // Step 2: Build formatted order number or Fancy OrderNumber
      const prefix = "SF"; // prefix ,as company name is StoreFleet
      const year = new Date().getFullYear(); // ex:- 2025
      const paddedSeq = String(sequenceNumber).padStart(4, 0); /// ex:- 0001

      this.orderNumber = `${prefix}${year}-${paddedSeq}`; // Assign to order
    } catch (err) {
      console.error("Error generating order number:", err);
      return next(err);
    }
  }

  next();
});
const OrderModel = mongoose.model("Order", orderSchema);
export default OrderModel;
