export const sellerMiddleware = (req, res, next) => {
  if (req.type !== "Seller") {
    return res.status(403).json({
      success: false,
      message: "Access denied, Seller Only",
    });
  }

  next();
};
export const adminMiddleware = (req, res, next) => {
  if (req.type !== "Admin") {
    return res.status(403).json({
      success: false,
      message: "Access denied, Admin Only",
    });
  }

  next();
};
