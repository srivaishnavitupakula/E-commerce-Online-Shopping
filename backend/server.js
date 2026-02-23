const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();
const app = express();

// MIDDLEWARE
// preserve rawBody for Stripe webhook signature verification
app.use(
  "/api/checkout/webhook",
  express.raw({ type: "application/json"})
);
app.use(
  express.json({
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true }));

// ROUTES
const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/products");
const checkoutRoutes = require("./routes/checkout");

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/uploads", express.static("uploads"));
app.use("/api/checkout", checkoutRoutes);
app.use("/api/webhook", require("./routes/webhook"));

// CONNECT DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));