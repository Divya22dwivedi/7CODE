const express = require("express");

const jobApplicationController = require("../controllers/jobApplicationController");

const upload= require("../middlewares/uploadMiddleware");

const userMiddleware = require("../middlewares/userMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| USER ROUTES
|--------------------------------------------------------------------------
*/

/**
 * Apply for a job
 *
 * POST /job/application/apply
 */
router.post(
  "/apply",
  userMiddleware,
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "currentPhoto", maxCount: 1 },
  ]),
  jobApplicationController.applyForJob
);


/**
 * Get all jobs applied by logged-in user
 *
 * GET /job/application/applied
 */
router.get(
  "/applied",
  userMiddleware,
  jobApplicationController.getAppliedJobs
);


/**
 * Check whether logged-in user has already applied for a job
 *
 * GET /job/application/check/:jobId
 */
router.get(
  "/check/:jobId",
  userMiddleware,
  jobApplicationController.checkApplication
);


/**
 * Get a single application
 *
 * GET /job/application/:applicationId
 */
router.get(
  "/:applicationId",
  userMiddleware,
  jobApplicationController.getApplicationById
);


/**
 * Delete own application
 *
 * DELETE /job/application/:applicationId
 */
router.delete(
  "/:applicationId",
  userMiddleware,
  jobApplicationController.deleteApplication
);


/*
|--------------------------------------------------------------------------
| APPLICATION / JOB ROUTES
|--------------------------------------------------------------------------
*/

/**
 * Get all applications for a specific job
 *
 * GET /job/application/job/:jobId
 *
 * Admin only because this exposes all applicants.
 */
router.get(
  "/job/:jobId",
  adminMiddleware,
  jobApplicationController.getApplicationsByJob
);


/**
 * Update application status
 *
 * PUT /job/application/:applicationId/status
 *
 * Body:
 * {
 *   "status": "Shortlisted"
 * }
 *
 * Admin only.
 */
router.put(
  "/:applicationId/status",
  adminMiddleware,
  jobApplicationController.updateApplicationStatus
);


/*
|--------------------------------------------------------------------------
| ADMIN ROUTES
|--------------------------------------------------------------------------
*/

/**
 * Get all applications
 *
 * GET /job/application/admin/all
 *
 * Optional query parameters:
 *
 * ?page=1
 * ?limit=20
 * ?status=Applied
 * ?jobId=xxxxxxxx
 */
router.get(
  "/admin/all",
  adminMiddleware,
  jobApplicationController.getAllApplications
);


/**
 * Get applications for a specific job
 *
 * GET /job/application/admin/job/:jobId
 */
router.get(
  "/admin/job/:jobId",
  adminMiddleware,
  jobApplicationController.getApplicationsByJob
);


/**
 * Update application status
 *
 * PUT /job/application/admin/:applicationId/status
 *
 * Body:
 * {
 *   "status": "Shortlisted"
 * }
 */
router.put(
  "/admin/:applicationId/status",
  adminMiddleware,
  jobApplicationController.updateApplicationStatus
);


/**
 * Delete any application
 *
 * DELETE /job/application/admin/:applicationId
 */
router.delete(
  "/admin/:applicationId",
  adminMiddleware,
  jobApplicationController.deleteAdminApplication
);


/**
 * Get application statistics
 *
 * GET /job/application/admin/stats
 *
 * Optional:
 *
 * ?jobId=xxxxxxxx
 */
router.get(
  "/admin/stats",
  adminMiddleware,
  jobApplicationController.getApplicationStats
);


module.exports = router;