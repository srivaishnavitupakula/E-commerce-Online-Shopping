const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
  // primary image (for backward compatibility)
  image: { type: String, default: null }, // stored path like "uploads/products/12345.jpg"
  // owner (seller who created the product)
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // available stock for the product
  stock: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});
module.exports = mongoose.model("Product", productSchema);