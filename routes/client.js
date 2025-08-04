const express = require("express");
const router = express.Router();
const Client = require("../models/Client");
const { v4: uuidv4 } = require("uuid");

// Create/register a new OAuth client
router.post("/register", async (req, res) => {
  const { name, redirectUris, scopes } = req.body;

  const clientId = uuidv4();
  const clientSecret = uuidv4(); // In production, use stronger generation or allow custom
  console.log(clientId, clientSecret);

  try {
    const client = new Client({
      clientId,
      clientSecret,
      name,
      redirectUris: redirectUris || [],
      scopes: scopes || [],
    });

    await client.save();

    res.status(201).json({
      clientId,
      clientSecret,
      message: "OAuth client registered successfully",
    });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Error creating client", details: err.message });
  }
});

module.exports = router;
