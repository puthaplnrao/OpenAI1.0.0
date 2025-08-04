const crypto = require("crypto");
const tokenCache = new Map();

function generateSecureToken(client) {
  const now = Date.now();
  const cached = tokenCache.get(client.clientId);

  if (cached && now < cached.expiresIn) {
    const remainingTime = Math.floor((cached.expiresIn - now) / 1000);
    return { token: cached.token, expiresIn: remainingTime };
  }
  const raw = `${client.clientId}:${client.clientSecret}:${now}`;
  const token = crypto
    .createHmac("sha256", process.env.ENC_SECRET)
    .update(raw)
    .digest("hex");
  const expiresIn = now + process.env.TOKEN_EXPIRATION_SEC * 1000; // 1 hour
  tokenCache.set(client.clientId, { token, expiresIn });
  tokenCache.set(token, { clientId: client.clientId, expiresIn });
  return { token, expiresIn: process.env.TOKEN_EXPIRATION_SEC };
}

function cacheverifyToken(token) {
  const cached = tokenCache.get(token);
  if (!cached) {
    return { valid: false, message: "Invalid token" };
  }
  const now = Date.now();
  if (now > cached.expiresIn) {
    tokenCache.delete(token);
    tokenCache.delete(cached.clientId);
    return { valid: false, message: "Token expired" };
  }
  return { valid: true, clientId: cached.clientId };
}

module.exports = { generateSecureToken, cacheverifyToken };
