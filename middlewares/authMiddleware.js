const {
  generateSecureToken,
  cacheverifyToken,
} = require("../utils/generateSecureToken");

module.exports = (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer "))
    return res.status(401).json({ error: "No token provided" });

  const token = authHeader.split(" ")[1];
  const tokenValidation = cacheverifyToken(token);
  if (!tokenValidation.valid) {
    return res.status(403).json({ error: tokenValidation.message });
  }
  next();
};
