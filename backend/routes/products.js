const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { authenticate, authorize } = require("../middlewares/auth");
const upload = require("../middlewares/upload");

router.get("/", productController.list);
router.get("/:id", productController.get);

// accept a single file under field name "image"
router.post(
  "/",
  authenticate,
  authorize(["seller"]),
  upload.single("image"),
  productController.create
);
router.put(
  "/:id",
  authenticate,
  authorize(["seller"]),
  upload.single("image"),
  productController.update
);
router.delete(
  "/:id",
  authenticate,
  authorize(["seller", "admin"]),
  productController.remove
);

module.exports = router;