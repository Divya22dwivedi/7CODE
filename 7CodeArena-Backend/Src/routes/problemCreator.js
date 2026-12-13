const express = require("express");
const problemRouter = express.Router();

const {
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemForAdmin,
  getProblemById,
  getAllProblem,
  getFeaturedProblems,
  solvedAllProblemByUser,
  submittedProblem,
  toggleLike,
  toggleDislike,
} = require("../controllers/problemController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");
const requirePermission = require("../middlewares/requirePermissionMiddleware");
const { PERMISSIONS } = require("../config/permissions");

// ─── ADMIN ROUTES ────────────────────────────────────────────────────────────
problemRouter.post(
  "/create",
  adminMiddleware,
  requirePermission(PERMISSIONS.PROBLEM_CREATE),
  createProblem
);

problemRouter.put(
  "/update/:id",
  adminMiddleware,
  requirePermission(PERMISSIONS.PROBLEM_UPDATE),
  updateProblem
);

problemRouter.delete(
  "/delete/:id",
  adminMiddleware,
  requirePermission(PERMISSIONS.PROBLEM_DELETE),
  deleteProblem
);

problemRouter.get(
  "/admin/:id",
  adminMiddleware,
  requirePermission(PERMISSIONS.PROBLEM_READ),
  getProblemForAdmin
);

// ─── USER ROUTES (BATTLE / ARENA CONTEXT) ──────────────────────────────────
problemRouter.post("/:id/like", userMiddleware, toggleLike);
problemRouter.post("/:id/dislike", userMiddleware, toggleDislike);
problemRouter.get("/problemById/:id", userMiddleware, getProblemById);
problemRouter.get("/getAllProblem", userMiddleware, getAllProblem);
problemRouter.get("/getFeaturedProblems", userMiddleware, getFeaturedProblems);
problemRouter.get("/problemSolvedByUser", userMiddleware, solvedAllProblemByUser);
problemRouter.get("/submittedProblem/:pid", userMiddleware, submittedProblem);

module.exports = problemRouter;