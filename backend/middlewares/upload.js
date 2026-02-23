const multer = require("multer");
const path = require("path");
const fs = require("fs");

// File filter: only images
const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only images allowed"), false);
  }
};

// If USE_S3=true and S3_BUCKET provided, use multer-s3; otherwise local disk storage
let storage;
if (process.env.USE_S3 === "true" && process.env.S3_BUCKET) {
  const AWS = require("aws-sdk");
  const multerS3 = require("multer-s3");

  AWS.config.update({
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION || "us-east-1",
  });
  const s3 = new AWS.S3();

  storage = multerS3({
    s3,
    bucket: process.env.S3_BUCKET,
    acl: "public-read",
    contentType: multerS3.AUTO_CONTENT_TYPE,
    key: (req, file, cb) => {
      const filename = `${Date.now()}-${file.originalname}`;
      cb(null, `products/${filename}`);
    },
  });
} else {
  // ensure uploads directory exists
  const uploadDir = path.join(process.cwd(), "uploads", "products");
  try {
    fs.mkdirSync(uploadDir, { recursive: true });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error("Could not create upload dir:", e);
  }

  storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
  });
}

const upload = multer({ storage, fileFilter });

module.exports = upload; // ✅ IMPORTANT
