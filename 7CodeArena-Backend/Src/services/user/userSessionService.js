const User = require("../../models/userModel");
const jwt = require("jsonwebtoken");
const redisClient = require("../../config/redis");
const crypto = require("crypto");

const createSession = async (req, res) => {
  try {
    const user = await User.findById(req.result._id);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // ✅ 1. If session already exists → reuse it
    if (user.currentSession) {
      return res.status(200).json({
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        role: user.role,
        currentSession: user.currentSession
      });
    }

    // ✅ 2. Only create new session if none exists
    const sessionCode = crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase();

    user.currentSession = sessionCode;
    await user.save();

    res.status(200).json({
      _id: user._id,
      username: user.username,
      emailId: user.emailId,
      role: user.role,
      currentSession: user.currentSession
    });

  } catch (err) {
    console.error("Create Session Error:", err);
    res.status(500).json({ error: "Failed to create session" });
  }
}; 


const logout = async (req, res) => {
  try {
    const { token } = req.cookies;
    const user = await User.findById(req.result._id);

    // If no token exists, they are already logged out but it also handles in usermiddleware
    if (!token) {
      return res.status(200).send("Already logged out");
    }

    // 2. Blacklist the token in Redis
    // We decode to find the expiration time so we don't store the blacklist forever
    const payload = jwt.decode(token);

    if (payload && payload.exp) {
      // Store in Redis until the token's original expiration time
      await redisClient.set(`token:${token}`, "Blacklisted");
      await redisClient.expireAt(`token:${token}`, payload.exp);
    }

    // 3. Clear the cookie from the browser
    // We pass the same options (httpOnly, secure) to ensure the browser finds the right cookie to delete
    res.cookie("token", null, {
      expires: new Date(0),
      httpOnly: true,
      secure: process.env.NODE_ENV === "production"
    });

    user.currentSession = null;
    await user.save();

    res.status(200).send("Logged Out Successfully");

  } catch (err) {
    // 503 is for Service Unavailable (Redis issues), or 500 for general server errors
    res.status(500).send("Error: " + err.message);
  }
};

module.exports = {
  createSession,
  logout
};