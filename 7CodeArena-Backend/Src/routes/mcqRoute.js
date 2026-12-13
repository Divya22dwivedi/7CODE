const express = require('express');
const mcqRouter = express.Router();
const mcqController = require('../controllers/mcqController');
const userMiddleware = require("../middlewares/userMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

// =========================================================================
// 1. GLOBAL & AGGREGATE LIST ENDPOINTS (Kept above dynamic id wildcards)
// =========================================================================

mcqRouter.get("/getAllMCQProblem", userMiddleware, mcqController.getMCQs);
mcqRouter.get("/getMCQProblemByCategory", userMiddleware, mcqController.getMcqByCategory);
mcqRouter.get("/getFeaturedMCQProblems", userMiddleware, mcqController.getFeaturedMCQs);
mcqRouter.get("/getMCQProblemSolvedByUser", userMiddleware, mcqController.getMCQsSolvedByUser);

// =========================================================================
// 2. SPECIFIC PROBLEM INSTANCE ENDPOINTS (Safely handles dynamic :id parameters)
// =========================================================================

mcqRouter.get('/getMCQProblemByUser/:id', userMiddleware, mcqController.getMCQByUser);
mcqRouter.post("/submit/:id", userMiddleware, mcqController.submitMCQAnswer);

// 🔥 Gamification
mcqRouter.post("/firstAccept/:id", userMiddleware, mcqController.markFirstAccepted);

// =========================================================================
// 3. ADMIN MANAGEMENT LIFECYCLE ENDPOINTS
// =========================================================================

// ✅ Protected Admin Operations
mcqRouter.post("/create", adminMiddleware, mcqController.createMCQ);
mcqRouter.put("/update/:id", adminMiddleware, mcqController.updateMCQ);
mcqRouter.delete("/delete/:id", adminMiddleware, mcqController.deleteMCQ);

module.exports = mcqRouter;