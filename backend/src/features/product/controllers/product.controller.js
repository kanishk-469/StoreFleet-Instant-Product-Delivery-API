// Please don't change the pre-written code
// Import the necessary modules here
import {
  addNewProductRepo,
  deleProductRepo,
  findProductRepo,
  getAllProductsRepo,
  getProductDetailsRepo,
  getTotalCountsOfProduct,
  updateProductRepo,
} from "../model/product.repository.js";
import ProductModel from "../model/product.schema.js";
import { ApplicationError } from "../../../custom-error-handler/ApplicationError.js";
import uploadToCloudinary from "../../../utils/cloudinaryUpload.js";

export const addNewProduct = async (req, res, next) => {
  try {
    const { title, description, price, category, stock, brand } = req.body;
    const userId = req.userId; // from JWT TOKEN

    console.log(req.body);

    console.log(req.file);
    const uploadResult = await uploadToCloudinary(req.file.buffer);

    const newProduct = {
      title,
      description,
      price,
      category,
      stock,
      brand,
      image: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
    };

    const product = await addNewProductRepo({
      ...newProduct,
      createdBy: userId,
    });

    if (product) {
      res.status(201).json({ success: true, product });
    } else {
      return next(
        new ApplicationError(
          400,
          "some error occured while adding new product!"
        )
      );
    }
  } catch (error) {
    return next(new ApplicationError(400, error.message));
  }
};

// my route router.route("/products").get(getAllProducts); for all filtering
export const getAllProducts = async (req, res, next) => {
  // Implement the functionality for search, filter and pagination this function.

  //Implement search product url:- http://localhost:3000/api/storefleet/product/products?
  //keyword=samsung&page=1

  // Implement filterProductByCategory url:- http://localhost:3000/api/storefleet/product/
  //products?keyword=oneplus&page=1&category=Mobile

  //Implement filterProductByPrice url:- http://localhost:3000/api/storefleet/product/
  //products?keyword=iphone&price[gte]=10000&price[lte]=200000

  //Implement filterProductByRating url from postman:- http://localhost:3000/api/storefleet/product/
  // products?rating[gte]=0&rating[lte]=4

  try {
    const keyword = req.query.keyword || "";

    const page = Number(req.query.page) || 1;
    const limit = 10; // customize per page
    const skip = (page - 1) * limit;

    const category = req.query.category;

    //Always use optional chaining (?.) in case the query doesn’t include those fields.
    const minPrice = parseFloat(req.query.price?.gte) || 0;
    const maxPrice = parseFloat(req.query.price?.lte) || Infinity;

    /*
    req.query = {
    rating: {
    gte: "0",
    lte: "4"
   }
   };*/
    const minRating = parseFloat(req.query.rating?.gte) || 0;
    const maxRating = parseFloat(req.query.rating?.lte) || 5;

    console.log("Inside getAllProducts function:- ", keyword, page, category);

    console.log(
      "Inside getAllProducts function:- max and min",
      minPrice,
      maxPrice,
      minRating,
      maxRating
    );

    // Build filterExpression
    let filterExpression = {};
    if (keyword.trim() !== "") {
      /*Decode:
      $regex: keyword - Use a regular expression to search for partial matches in the name field.
      $options: "i" - Make it case-insensitive (so “samsung”, “Samsung”, and “SAMSUNG” all match).
      */
      filterExpression.name = { $regex: keyword, $options: "i" };
    }

    filterExpression.price = { $gte: minPrice, $lte: maxPrice };
    filterExpression.rating = { $gte: minRating, $lte: maxRating };

    if (category) {
      filterExpression.category = category;
    }

    //By using projection operators of MongoDB Driver not Mongoose ODM,It allow us to change
    //the view of data,
    // which we are recieving on the client, we can control the fields,
    //whichever to send as response from the collection(table) or not.
    //project({ name: 1, price: 1, _id: 0, ratings: { $slice: 1 } }) 1 means include ,0 means exclude
    //.project() is a native MongoDB driver method, not a Mongoose method.

    /*NOTE:-
    But ProductModel.find() in Mongoose returns a Mongoose Query object, which supports methods like:
   .select() (to choose fields) behaves similar to .project() 
   .limit() 
   .skip() -- If you call .skip(10), MongoDB will ignore the first 10 records and start from the 11th.
              This is how you jump between pages.
   .sort()
   .populate()
    */
    const products = await ProductModel.find(filterExpression)
      .select("name price description ratings images reviews -_id") // "-" excludes a field
      .skip(skip)
      .limit(limit);

    // console.log(products);
    res.status(200).json({
      succes: true,
      message: `Query successfully Executed..!`,
      products: products.length == 0 ? "No Such product Available" : products,
    });
  } catch (err) {
    console.error("Error on Searching Products", err);
    return next(new ApplicationError(500, "Error while fetching products"));
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const updatedProduct = await updateProductRepo(req.params.id, req.body);
    if (updatedProduct) {
      res.status(200).json({ success: true, updatedProduct });
    } else {
      return next(new ApplicationError(400, "Product not found!"));
    }
  } catch (error) {
    return next(new ApplicationError(400, error));
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const deletedProduct = await deleProductRepo(req.params.id);

    if (deletedProduct) {
      res.status(200).json({ success: true, deletedProduct });
    } else {
      return next(new ApplicationError(400, "Product not found!"));
    }
  } catch (error) {
    return next(new ApplicationError(400, error));
  }
};

export const getProductDetails = async (req, res, next) => {
  try {
    const productDetails = await getProductDetailsRepo(req.params.id);
    if (productDetails) {
      res.status(200).json({ success: true, productDetails });
    } else {
      return next(new ApplicationError(400, "Product not found!"));
    }
  } catch (error) {
    return next(new ApplicationError(400, error));
  }
};

export const rateProduct = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const { rating, comment } = req.body;
    const user = req.user._id;
    const name = req.user.name;
    const review = {
      user,
      name,
      rating: Number(rating),
      comment,
    };
    if (!rating) {
      return next(new ApplicationError(400, "rating can't be empty"));
    }
    const product = await findProductRepo(productId);
    if (!product) {
      return next(new ApplicationError(400, "Product not found!"));
    }
    const findRevieweIndex = product.reviews.findIndex((rev) => {
      return rev.user.toString() === user.toString();
    });
    if (findRevieweIndex >= 0) {
      product.reviews.splice(findRevieweIndex, 1, review);
    } else {
      product.reviews.push(review);
    }
    let avgRating = 0;
    product.reviews.forEach((rev) => {
      avgRating += rev.rating;
    });

    const updatedRatingOfProduct = avgRating / product.reviews.length;
    product.rating = updatedRatingOfProduct;
    await product.save({ validateBeforeSave: false });
    res
      .status(201)
      .json({ success: true, msg: "Thanks for rating the product", product });
  } catch (error) {
    return next(new ApplicationError(500, error));
  }
};

export const getAllReviewsOfAProduct = async (req, res, next) => {
  try {
    const product = await findProductRepo(req.params.id);
    if (!product) {
      return next(new ApplicationError(400, "Product not found!"));
    }
    res.status(200).json({ success: true, reviews: product.reviews });
  } catch (error) {
    return next(new ApplicationError(400, error));
  }
};

export const deleteReview = async (req, res, next) => {
  // Insert the essential code into this controller wherever necessary to resolve issues related to removing reviews and updating product ratings.
  try {
    const { productId, reviewId } = req.query;
    if (!productId || !reviewId) {
      return next(
        new ApplicationError(
          400,
          "pls provide productId and reviewId as query params"
        )
      );
    }
    const product = await findProductRepo(productId);
    if (!product) {
      return next(new ApplicationError(400, "Product not found!"));
    }
    const reviews = product.reviews;

    const isReviewExistIndex = reviews.findIndex((rev) => {
      return rev._id.toString() === reviewId.toString();
    });
    if (isReviewExistIndex < 0) {
      return next(new ApplicationError(400, "review doesn't exist"));
    }

    const reviewToBeDeleted = reviews[isReviewExistIndex];
    reviews.splice(isReviewExistIndex, 1);

    await product.save({ validateBeforeSave: false });
    res.status(200).json({
      success: true,
      msg: "review deleted successfully",
      deletedReview: reviewToBeDeleted,
      product,
    });
  } catch (error) {
    return next(new ApplicationError(500, error));
  }
};
