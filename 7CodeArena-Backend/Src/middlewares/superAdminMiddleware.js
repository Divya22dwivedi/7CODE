const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const redisClient = require("../config/redis");

const superAdminMiddleware = async (req, res, next) => {
    try {
        const { token } = req.cookies;

        // 1. Token Check
        if (!token) {
            console.log("❌ SUPER_ADMIN_DEBUG: No token found in cookies");
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // 2. Verify JWT Token
        let payload;
        try {
            payload = jwt.verify(
                token,
                process.env.JWT_SECRET_KEY
            );
        } catch (jwtErr) {
            console.log(
                "❌ SUPER_ADMIN_DEBUG: JWT Verify Failed:",
                jwtErr.message
            );
            return res.status(401).json({
                success: false,
                message: "Invalid or expired token"
            });
        }

        const userId = payload.id || payload._id;

        // 3. Redis Blacklist Check
        const isBlacklisted = await redisClient.exists(`token:${token}`);
        if (isBlacklisted === 1 || isBlacklisted === true) {
            console.log("❌ SUPER_ADMIN_DEBUG: Token is blacklisted");
            return res.status(401).json({
                success: false,
                message: "Session expired, please login again"
            });
        }

        // 4. Get User from DB (Excluding password)
        const user = await User.findById(userId).select("-password");
        if (!user) {
            console.log("❌ SUPER_ADMIN_DEBUG: User not found ID:", userId);
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        // 5. SUPER ADMIN ROLE CHECK
        if (user.role !== "super_admin") {
            console.log(
                `🚫 SUPER_ADMIN_DEBUG: Access Denied for: ${user.username} (Role: ${user.role})`
            );
            return res.status(403).json({
                success: false,
                message: "Access Denied: Super admin privileges required"
            });
        }

        console.log(
            `✅ SUPER_ADMIN_DEBUG: Super Admin Verified: ${user.username}`
        );

        // Attach user to req object (dono user aur result standard compatibility ke liye)
        req.user = user;
        req.result = user;

        next();

    } catch (err) {
        console.error(
            "🔥 SUPER_ADMIN_DEBUG: Unexpected Middleware Error:",
            err.message
        );
        return res.status(401).json({
            success: false,
            message: "Authentication failed"
        });
    }
};

module.exports = superAdminMiddleware;