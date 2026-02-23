const express = require("express");
const { stripeWebhook } = require("../controllers/webhook");

const router = express.Router();

// IMPORTANT: raw body
router.post(
  "/stripe",
  require("express").raw({ type: "application/json" }),
  stripeWebhook
);

module.exports = router;
