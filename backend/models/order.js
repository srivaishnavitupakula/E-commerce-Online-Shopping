const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  items: [
    {
      product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
      qty: Number,
      price: Number
    }
  ],

  shippingAddress: Object,
  paymentMethod: String,
  totalAmount: Number,
  paymentStatus: { 
    type: String, 
    enum:["pending", "paid", "failed"],
    default: "pending",
  },
  orderStatus:{
    type: String,
    enum: ["created","confirmed","shipped"],
    default: "created",
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", OrderSchema);
