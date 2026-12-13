const express = require("express");
const bundleRouter = express.Router();

const bundleController = require("../controllers/bundleController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");
const requirePermission = require('../middlewares/requirePermissionMiddleware');


// ============================================================
// USER ROUTES
// ============================================================

// Get all active bundles of a room
bundleRouter.get(
  "/room/:roomId",
  userMiddleware,
  bundleController.getBundlesByRoom
);

// Get single bundle
bundleRouter.get(
  "/:bundleId",
  userMiddleware,
  bundleController.getBundleById
);


// ============================================================
// ADMIN ROUTES
// ============================================================

// Create bundle
bundleRouter.post(
  "/create",
  adminMiddleware,
  requirePermission('bundle:create'),
  bundleController.createBundle
);

// Get all bundles of a room - including inactive
bundleRouter.get(
  "/admin/room/:roomId",
  adminMiddleware,
  requirePermission('bundle:read'),
  bundleController.getBundlesByRoomForAdmin
);

// Get single bundle - admin
bundleRouter.get(
  "/admin/:bundleId",
  adminMiddleware,
  requirePermission('bundle:read'),
  bundleController.getBundleByIdForAdmin
);

// Update bundle
bundleRouter.put(
  "/update/:bundleId",
  adminMiddleware,
  requirePermission('bundle:update'),
  bundleController.updateBundle
);

// Delete bundle
bundleRouter.delete(
  "/delete/:bundleId",
  adminMiddleware,
  requirePermission('bundle:delete'),
  bundleController.deleteBundle
);


module.exports = bundleRouter;