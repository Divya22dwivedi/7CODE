const express = require("express");

const {
    getDashboard,
    getAdmins,
    updateAdminPermissions,
    changeUserRole,
    getAuditLogs
} = require("../controllers/superAdminController");

const userMiddleware = require("../middlewares/userMiddleware");
const superAdminMiddleware = require("../middlewares/superAdminMiddleware");

const superAdminRoute = express.Router();

superAdminRoute.use(userMiddleware);
superAdminRoute.use(superAdminMiddleware);

superAdminRoute.get("/dashboard", getDashboard);
superAdminRoute.get("/audit-logs", getAuditLogs);

superAdminRoute.get("/admins", getAdmins);

superAdminRoute.patch(
    "/admins/:userId/permissions",
    updateAdminPermissions
);

superAdminRoute.patch(
    "/users/:userId/role",
    changeUserRole
);

module.exports = superAdminRoute;