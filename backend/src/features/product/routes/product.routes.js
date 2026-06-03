//TAG DEFINITION
/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product Management APIs
 */

//manages routes/paths to ProductController

//get all products
/**
 * @swagger
 * /products:
 *   get:
 *     summary: Get all products
 *     tags: [Products]
 *     responses:
 *       200:
 *         description: List of all products
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Product'
 */

//get single product
/**
 * @swagger
 * /products/{id}:
 *   get:
 *     summary: Get single product by ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Product ID
 *     responses:
 *       200:
 *         description: Product found
 *       404:
 *         description: Product not found
 */

////create product seller only + file upload
/**
 * @swagger
 * /products:
 *   post:
 *     summary: Create new product (Seller only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - desc
 *               - price
 *               - imageUrl
 *             properties:
 *               title:
 *                 type: string
 *               desc:
 *                 type: string
 *               price:
 *                 type: number
 *               categories:
 *                 type: string
 *               sizes:
 *                 type: string
 *               imageUrl:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Product created successfully
 *       403:
 *         description: Seller access required
 */

//delete product (SELLER ONLY)
/**
 * @swagger
 * /products/{id}:
 *   delete:
 *     summary: Delete a product (Seller only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted
 *       404:
 *         description: Product not found
 */

///Average price aggregation concept (SELLER ONLY)
/**
 * @swagger
 * /products/averagePrice:
 *   get:
 *     summary: Get average product price per category (Seller only)
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Average price calculated
 */

//filter product
/**
 * @swagger
 * /products/filter:
 *   get:
 *     summary: Filter products by price and categories
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum price filter
 *       - in: query
 *         name: categories
 *         schema:
 *           type: string
 *         description: Categories (comma separated)
 *     responses:
 *       200:
 *         description: Filtered products list
 */

//

import express from "express";
import {
  addNewProduct,
  deleteProduct,
  deleteReview,
  getAllProducts,
  getAllReviewsOfAProduct,
  getProductDetails,
  rateProduct,
  updateProduct,
} from "../controllers/product.controller.js";

import jwtAuthMiddleware, {
  authByUserRole,
} from "../../../middlewares/jwtAuth.middleware.js";
import { fileUploadCloudinary } from "../../../middlewares/fileUploadCloudinary.middleware.js";

const router = express.Router();

// GET Routes
router.route("/products").get(getAllProducts);
router.route("/details/:id").get(getProductDetails);
router.route("/reviews/:id").get(getAllReviewsOfAProduct);

// POST Routes
// admin-only
router
  .route("/add")
  .post(
    jwtAuthMiddleware,
    authByUserRole(["admin"]),
    fileUploadCloudinary.single("image"),
    addNewProduct
  );
router
  .route("/update/:id")
  .put(jwtAuthMiddleware, authByUserRole(["admin"]), updateProduct);

// DELETE ROUTE
// Admin only
router
  .route("/delete/:id")
  .delete(jwtAuthMiddleware, authByUserRole(["admin"]), deleteProduct);

// POST Routes User
router.route("/rate/:id").put(jwtAuthMiddleware, rateProduct);

// DELETE Routes User
router.route("/review/delete").delete(jwtAuthMiddleware, deleteReview);

export default router;
