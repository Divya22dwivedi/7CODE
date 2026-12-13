const jwt = require('jsonwebtoken');
const User = require('../models/userModel');
const redisClient = require('../config/redis');

 const userMiddleware = async (req, res, next) => {
    try {
        const { token } = req.cookies;
        if (!token) {
            console.log("❌ DEBUG: No token found in cookies");
            return res.status(401).send("Error: Token is not present");
        }
        // 1. Verify JWT
        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
        } catch (jwtErr) {
            console.log("❌ DEBUG: JWT Verify Failed:", jwtErr.message);
            return res.status(401).send("Error: Invalid Token");
        }

        const { id } = payload;
        console.log("🔍 DEBUG: Searching for User ID:", id);

        // 2. Database Check
        const result = await User.findById(id);
        if (!result) {
            console.log("❌ DEBUG: User not found in DB for ID:", id);
            return res.status(401).send("Error: User not found");
        }

        // 3. Redis Blacklist Check
        // Important: Ensure redisClient is connected and check the return type
        const isBlacklisted = await redisClient.exists(`token:${token}`);
        console.log("🔍 DEBUG: Redis Blacklist Status:", isBlacklisted);

        if (isBlacklisted === 1 || isBlacklisted === true) {
            console.log("❌ DEBUG: Token is blacklisted in Redis");
            return res.status(401).send("Error: Invalid Token (Logged Out)");
        }

        console.log("✅ DEBUG: Auth Success for:", result.username);
        req.result = result;
        next();

    } catch (err) {
        console.error("🔥 DEBUG: Unexpected Middleware Error:", err);
        res.status(401).send("Error: " + err.message);
    }
};

module.exports = userMiddleware;
