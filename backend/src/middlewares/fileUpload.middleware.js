import multer from "multer";
import path from "path";
import ApplicationError from "../error-handler/applicationError.js";

const storageConfig = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const fileName = Date.now() + path.extname(file.originalname);
    cb(null, fileName);
  },
});

function fileFilter(req, file, cb) {
  const allowedMimeTypes = ["image/jpeg", "image/png"];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    console.log(file.mimetype);
    cb(new ApplicationError("Only JPG AND PNG files are allowed", 403));
  }

  cb(null, true);
}

export const fileUpload = multer({
  storage: storageConfig,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});
