const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const verifyToken = require("../middlewares/authMiddleware");
const {
  generateSecureToken,
  cacheverifyToken,
} = require("../utils/generateSecureToken");

router.post("/test-encryption", authController.testEncryption);

// Public Routes
router.post("/register", verifyToken, authController.register);
router.post("/login", verifyToken, authController.login);
router.post("/update-password", verifyToken, authController.updatePassword);
router.post("/token", authController.issueToken);

// Protected Route Example
router.get("/secure-data", verifyToken, (req, res) => {
  res.json({ message: "This is protected data.", user: req.user });
});

module.exports = router;
