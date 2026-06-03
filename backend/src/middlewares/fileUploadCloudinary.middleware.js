import multer from "multer";

const storage = multer.memoryStorage();

function fileFilter(req, file, cb) {
  const allowedMimeTypes = ["image/jpeg", "image/png", "image/webP"];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error("Only JPG, PNG and WEBP are allowed"));
  }
  cb(null, true);
}

export const fileUploadCloudinary = multer({
  storage,
  fileFilter,
  limits: 5 * 1024 * 1024,
});
