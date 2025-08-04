const express = require("express");
const router = express.Router();
const Client = require("../models/Client");
const { v4: uuidv4 } = require("uuid");

// Create/register a new OAuth client
router.post("/querytest", async (req, res) => {
  const response = {
    orders: [
      { product: "Widget A", quantity: 2, price: 19.99 },
      { product: "Widget B", quantity: 1, price: 9.99 },
      { product: "Widget C", quantity: 3, price: 5.99 },
    ],
  };
  res.status(200).json(response);
});

module.exports = router;
