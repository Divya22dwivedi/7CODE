const express = require("express");

const battleProgressRouter = express.Router();

const battleProgressController = require("../controllers/battleProgressController");

const userMiddleware = require("../middlewares/userMiddleware");

// ============================================================
// GET CURRENT PLAYER PROGRESS
// ============================================================

battleProgressRouter.get(
  "/progress",
  userMiddleware,
  battleProgressController.getProgress
);

// ============================================================
// GET NEXT BUNDLE
// ============================================================

battleProgressRouter.get(
  "/next",
  userMiddleware,
  battleProgressController.getNextBundle
);

// ============================================================
// COMPLETE BUNDLE
// ============================================================

battleProgressRouter.post(
  "/complete",
  userMiddleware,
  battleProgressController.completeBundle
);

module.exports = battleProgressRouter;