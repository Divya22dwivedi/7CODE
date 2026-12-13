const requirePermission = (permission) => {

    return (req, res, next) => {

        const user = req.result;

        if (!user) {
            return res.status(401).json({
                error: "Authentication required"
            });
        }

        // SUPER ADMIN = FULL ACCESS
        if (user.role === "super_admin") {
            return next();
        }

        // Must be admin
        if (user.role !== "admin") {
            return res.status(403).json({
                error: "Admin privileges required"
            });
        }

        // Permission check
        if (!user.permissions?.includes(permission)) {

            console.log(
                `🚫 PERMISSION_DENIED: ${user.username} -> ${permission}`
            );

            return res.status(403).json({
                error: "Permission denied",
                requiredPermission: permission
            });
        }

        console.log(
            `✅ PERMISSION_GRANTED: ${user.username} -> ${permission}`
        );

        next();
    };
};

module.exports = requirePermission;