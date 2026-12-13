const User = require("../models/userModel");
const AuditLog = require("../models/AuditLog");
const { PERMISSIONS, ALL_PERMISSIONS } = require("../config/permissions");

const getDashboard = async (req, res, next) => {
    try {
        const [
            totalUsers,
            totalAdmins,
            totalSuperAdmins
        ] = await Promise.all([
            User.countDocuments({ role: "user" }),
            User.countDocuments({ role: "admin" }),
            User.countDocuments({ role: "super_admin" })
        ]);

        res.json({
            success: true,
            data: {
                totalUsers,
                totalAdmins,
                totalSuperAdmins
            }
        });
    } catch (error) {
        next(error);
    }
};

const getAuditLogs = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const { action, search } = req.query;

    let query = {};

    if (action && action !== "all") {
      query.action = action;
    }

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: "i" } },
        { emailId: { $regex: search, $options: "i" } },
        { action: { $regex: search, $options: "i" } },
        { ip: { $regex: search, $options: "i" } },
      ];
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(query)
        .populate("user", "username email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      AuditLog.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

// All accounts (Users, Admins, Super Admins) fetch karne ke liye
const getAdmins = async (req, res, next) => {
    try {
        const admins = await User.find({})
            .select("_id username email role permissions createdAt")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            admins
        });
    } catch (error) {
        next(error);
    }
};

const updateAdminPermissions = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { permissions = [] } = req.body;

        // 🔥 Fixed: ALL_PERMISSIONS array par includes check lagaya
        const invalidPermissions = permissions.filter(
            permission => !ALL_PERMISSIONS.includes(permission)
        );

        if (invalidPermissions.length) {
            return res.status(400).json({
                success: false,
                message: "Invalid permissions",
                invalidPermissions
            });
        }

        const target = await User.findById(userId);

        if (!target) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        if (target.role !== "admin") {
            return res.status(400).json({
                success: false,
                message: "Permissions can only be managed for admins"
            });
        }

        target.permissions = permissions;
        await target.save();

        res.json({
            success: true,
            message: "Permissions updated",
            user: {
                _id: target._id,
                username: target.username,
                role: target.role,
                permissions: target.permissions
            }
        });
    } catch (error) {
        next(error);
    }
};

const changeUserRole = async (req, res, next) => {
    try {
        const { userId } = req.params;
        const { role } = req.body;

        const allowedRoles = ["user", "admin", "super_admin"];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid role"
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        user.role = role;

        if (role !== "admin") {
            user.permissions = [];
        }

        await user.save();

        res.json({
            success: true,
            message: "Role updated",
            user: {
                _id: user._id,
                username: user.username,
                role: user.role,
                permissions: user.permissions
            }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getDashboard,
    getAdmins,
    getAuditLogs,
    updateAdminPermissions,
    changeUserRole
};