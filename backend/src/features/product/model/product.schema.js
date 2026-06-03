import { timeStamp } from "console";
import mongoose from "mongoose";

const producSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "product name is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "product description name is required"],
      minLength: [
        10,
        "product description should be atleat 10 characters long",
      ],
    },
    price: {
      type: Number,
      required: [true, "product price  is required"],
      maxLength: [8, "price can be of maximum 8 digits"],
    },
    rating: {
      type: Number,
      default: 0,
    },
    // images: [
    //   {
    //     public_id: {
    //       type: String,
    //       required: true,
    //     },
    //     url: {
    //       type: String,
    //       required: true,
    //     },
    //   },
    // ],
    image: {
      type: String,
      required: true,
    },
    imagePublicId: {
      /* Why Store public_id? > Because when product is deleted:
      cloudinary.uploader.destroy( public_id) 
      needs storefleet/products/abcxyz
      */
      type: String,
      required: true,
    },
    brand: {
      type: String,
      required: [true, "Brand name is required"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "product category is required"],
      enum: [
        "Mobile",
        "Electronics",
        "Clothing",
        "Home & Garden",
        "Automotive",
        "Health & Beauty",
        "Sports & Outdoors",
        "Toys & Games",
        "Books & Media",
        "Jewellery",
        "Food & Grocery",
        "Furniture",
        "Shoes",
        "Pet Supplies",
        "Office Supplies",
        "Baby & Kids",
        "Art & Collectibles",
        "Travel & Luggage",
        "Music Instruments",
        "Electrical Appliances",
        "Handmade Crafts",
      ],
    },
    stock: {
      type: Number,
      required: [true, "product stock is mandatory"],
      maxLength: [5, "stock can be maximum 5 digits"],
      default: 1,
    },
    reviews: [
      {
        user: {
          type: mongoose.Schema.ObjectId,
          type: String,
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        rating: {
          type: Number,
          required: true,
        },
        comment: {
          type: String,
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // createdAt: {
    //   type: Date,
    //   default: Date.now(),
    // },
  },
  { timestamps: true }
);

const ProductModel = mongoose.model("Product", producSchema);
export default ProductModel;
