const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const redisClient = require("../config/redis");

const adminMiddleware = async (req, res, next) => {

    try {

        const { token } = req.cookies;

        // 1. Token check
        if (!token) {
            console.log("❌ ADMIN_DEBUG: No token found in cookies");

            return res.status(401).json({
                error: "Authentication required"
            });
        }

        // 2. Verify JWT
        let payload;

        try {

            payload = jwt.verify(
                token,
                process.env.JWT_SECRET_KEY
            );

        } catch (jwtErr) {

            console.log(
                "❌ ADMIN_DEBUG: JWT Verify Failed:",
                jwtErr.message
            );

            return res.status(401).json({
                error: "Invalid or expired token"
            });
        }

        const userId = payload.id || payload._id;

        // 3. Redis blacklist
        const isBlacklisted =
            await redisClient.exists(`token:${token}`);

        if (
            isBlacklisted === 1 ||
            isBlacklisted === true
        ) {

            console.log(
                "❌ ADMIN_DEBUG: Token is blacklisted"
            );

            return res.status(401).json({
                error: "Session expired, please login again"
            });
        }

        // 4. Get user
        const user = await User.findById(userId);

        if (!user) {

            console.log(
                "❌ ADMIN_DEBUG: User not found:",
                userId
            );

            return res.status(401).json({
                error: "User account not found"
            });
        }

        // 5. ADMIN / SUPER ADMIN CHECK
        if (
            user.role !== "admin" &&
            user.role !== "super_admin"
        ) {

            console.log(
                `🚫 ADMIN_DEBUG: Access Denied for user: ${user.username} (Role: ${user.role})`
            );

            return res.status(403).json({
                error: "Access Denied: Admin privileges required"
            });
        }

        console.log(
            `✅ ADMIN_DEBUG: Admin Verified: ${user.username} (${user.role})`
        );

        // Keep existing controller compatibility
        req.result = user;

        next();

    } catch (err) {

        console.error(
            "🔥 ADMIN_DEBUG: Unexpected Error:",
            err.message
        );

        return res.status(401).json({
            error: "Authentication failed"
        });
    }
};

module.exports = adminMiddleware;