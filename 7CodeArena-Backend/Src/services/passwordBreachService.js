const crypto = require("crypto");
const axios = require("axios");
const redisClient = require("../config/redis");

/**
 * SHA-1 hash generator
 */
function sha1(text) {
  return crypto.createHash("sha1").update(text).digest("hex").toUpperCase();
}

/**
 * Check password against HaveIBeenPwned API
 * Uses K-Anonymity model with Redis caching per password hash
 */
async function isPasswordBreached(password) {
  const hash = sha1(password);
  const cacheKey = `pw:${hash}`;

  // Check Redis cache first
  const cached = await redisClient.get(cacheKey);
  if (cached !== null) {
    return cached === "1"; // Return cached result
  }

  // Split hash for K-anonymity
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);
  const url = `https://api.pwnedpasswords.com/range/${prefix}`;

  // Fetch from HIBP API
  const response = await axios.get(url, { timeout: 5000 });
  const lines = response.data.split("\r\n");

  // Check if suffix exists
  const breached = lines.some(line => line.split(":")[0] === suffix);

  // Cache result in Redis for 24 hours
  await redisClient.setEx(cacheKey, 24 * 60 * 60, breached ? "1" : "0");

  return breached;
}

module.exports = { isPasswordBreached };