const express = require("express");

const jobRouter = express.Router();

const jobController = require("../controllers/jobController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");


// =====================================================
// Public / User Routes
// =====================================================

// Get all jobs
jobRouter.get(
  "/getalljobs", 
  jobController.getAllJobs
);

// Featured jobs
jobRouter.get(
  "/featured",
  userMiddleware,
  jobController.getFeaturedJobs
);

// Recommended jobs
jobRouter.get(
  "/recommended",
  userMiddleware,
  jobController.getRecommendedJobs
);

// Search & Filter Jobs
jobRouter.get(
  "/search",
  userMiddleware,
  jobController.searchJobs
);

// Get job details
jobRouter.get(
  "/details/:id",
  userMiddleware,
  jobController.getJobById
);

// Similar Jobs
jobRouter.get(
  "/similar/:id",
  userMiddleware,
  jobController.getSimilarJobs
);

// All applied jobs of current user
jobRouter.get(
  "/applied",
  userMiddleware,
  jobController.getAppliedJobs
);

// Saved jobs
jobRouter.get(
  "/saved",
  userMiddleware,
  jobController.getSavedJobs
);

// Referral jobs
jobRouter.get(
  "/referrals",
  userMiddleware,
  jobController.getReferralJobs
);

// Apply for a job
jobRouter.post(
  "/apply/:id",
  userMiddleware,
  jobController.applyJob
);

// Save a job
jobRouter.post(
  "/save/:id",
  userMiddleware,
  jobController.saveJob
);

// Remove saved job
jobRouter.delete(
  "/unsave/:id",
  userMiddleware,
  jobController.unsaveJob
);


// =====================================================
// Validate Battle Level
// =====================================================

// Validate Battle Level
jobRouter.get(
    "/validate-battle-level/:jobId",
    userMiddleware,
    jobController.validateBattleArenaLevel
);


// =====================================================
// Admin Routes
// =====================================================

// Get all jobs (including drafts/closed)
jobRouter.get(
  "/admin/getalljobs",
  adminMiddleware,
  jobController.getAllJobsForAdmin
);

// Create job
jobRouter.post(
  "/create",
  adminMiddleware,
  jobController.createJob 
);

jobRouter.get(
  "/:jobId",
  userMiddleware,
  jobController.getJobById
);

// Update job
jobRouter.put(
  "/update/:jobId",
  adminMiddleware,
  jobController.updateJob
);  

// Delete job
jobRouter.delete(
  "/delete/:jobId",
  adminMiddleware,
  jobController.deleteJob
);

// Open Job
jobRouter.patch(
  "/open/:id",
  adminMiddleware,
  jobController.openJob
);

// Close Job
jobRouter.patch(
  "/close/:id",
  adminMiddleware,
  jobController.closeJob
);

// ============================================================
// ADMIN ANALYTICS
// ============================================================

jobRouter.get(
    "/admin/analytics",
    adminMiddleware,
    jobController.getAllJobsAnalytics
);


jobRouter.get(
    "/admin/analytics/:jobId",
    adminMiddleware,
    jobController.getJobAnalytics
);

module.exports = jobRouter;