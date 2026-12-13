const jobApplicationService = require("../services/jobApplicationService");

// ============================================================
// ERROR RESPONSE HELPER
// ============================================================

const sendError = (res, error, fallbackMessage) => {
  console.error(error);

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || fallbackMessage,
  });
};

// ============================================================
// USER CONTROLLERS
// ============================================================

/**
 * Apply for a job
 *
 * POST /job/application/apply
 *
 * Protected:
 * userMiddleware
 *
 * Expected multipart/form-data:
 *
 * resume       -> resume file
 * currentPhoto -> current photo file
 *
 * Other fields:
 * jobId
 * fullName
 * email
 * phone
 * dateOfBirth
 * college
 * course
 * branch
 * graduationYear
 * cgpa
 * currentLocation
 * aadhaarNumber
 * isAppearingStudent
 * github
 * linkedin
 * portfolio
 * coverLetter
 * eligibilityCode
 * instagramUsername
 * socialLinkedin
 * joinedWhatsappChannel
 */
const applyForJob = async (req, res) => {
  try {
    const applicantId = req.result?._id;

    if (!applicantId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const application =
      await jobApplicationService.applyForJob({
        applicantId,

        body: req.body,

        // upload.fields() puts files here
        files: req.files,

        // Kept for compatibility in case the middleware
        // is changed to upload.single() in the future.
        file: req.file,
      });

    return res.status(201).json({
      success: true,
      message: "Job application submitted successfully.",
      application,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to submit job application."
    );
  }
};

/**
 * Get all jobs applied by logged-in user
 *
 * GET /job/application/applied
 *
 * Query:
 * ?page=1
 * ?limit=10
 * ?status=Applied
 */
const getAppliedJobs = async (req, res) => {
  try {
    const applicantId = req.result?._id;

    if (!applicantId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const result =
      await jobApplicationService.getAppliedJobs(
        applicantId,
        {
          page: req.query.page,
          limit: req.query.limit,
          status: req.query.status,
        }
      );

    return res.status(200).json({
      success: true,
      message: "Applied jobs fetched successfully.",
      ...result,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch applied jobs."
    );
  }
};

/**
 * Check whether logged-in user already applied
 *
 * GET /job/application/check/:jobId
 */
const checkApplication = async (req, res) => {
  try {
    const applicantId = req.result?._id;
    const { jobId } = req.params;

    if (!applicantId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const result =
      await jobApplicationService.checkApplication(
        applicantId,
        jobId
      );

    return res.status(200).json({
      success: true,
      message: "Application status checked successfully.",
      ...result,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to check application."
    );
  }
};

/**
 * Get a single application belonging to logged-in user
 *
 * GET /job/application/:applicationId
 */
const getApplicationById = async (req, res) => {
  try {
    const applicantId = req.result?._id;
    const { applicationId } = req.params;

    if (!applicantId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const application =
      await jobApplicationService.getApplicationById(
        applicationId,
        applicantId
      );

    return res.status(200).json({
      success: true,
      message: "Application fetched successfully.",
      application,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch application."
    );
  }
};

/**
 * Delete own application
 *
 * DELETE /job/application/:applicationId
 *
 * Important:
 * This route is protected by userMiddleware.
 *
 * The service receives isAdmin=false because admin
 * deletion has its own separate route.
 */
const deleteApplication = async (req, res) => {
  try {
    const userId = req.result?._id;
    const { applicationId } = req.params;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Please login first.",
      });
    }

    const deletedApplication =
      await jobApplicationService.deleteApplication(
        applicationId,
        userId,
        false
      );

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
      application: deletedApplication,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to delete application."
    );
  }
};

// ============================================================
// ADMIN CONTROLLERS
// ============================================================

/**
 * Get all applications
 *
 * GET /job/application/admin/all
 *
 * Query:
 * ?page=1
 * ?limit=20
 * ?status=Applied
 * ?jobId=xxxxxxxx
 * ?search=saket
 */
const getAllApplications = async (req, res) => {
  try {
    const result =
      await jobApplicationService.getAllApplications({
        page: req.query.page,
        limit: req.query.limit,
        status: req.query.status,
        jobId: req.query.jobId,
        search: req.query.search,
      });

    return res.status(200).json({
      success: true,
      message: "Applications fetched successfully.",
      ...result,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch applications."
    );
  }
};

/**
 * Get applications for a specific job
 *
 * GET /job/application/job/:jobId
 *
 * OR
 *
 * GET /job/application/admin/job/:jobId
 */
const getApplicationsByJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const result =
      await jobApplicationService.getApplicationsByJob(
        jobId,
        {
          page: req.query.page,
          limit: req.query.limit,
          status: req.query.status,
          search: req.query.search,
        }
      );

    return res.status(200).json({
      success: true,
      message: "Job applications fetched successfully.",
      ...result,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch job applications."
    );
  }
};

/**
 * Update application status
 *
 * PUT /job/application/:applicationId/status
 *
 * OR
 *
 * PUT /job/application/admin/:applicationId/status
 *
 * Body:
 * {
 *   "status": "Shortlisted"
 * }
 */
const updateApplicationStatus = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    const adminId = req.result?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Admin authentication required.",
      });
    }

    if (!status || !String(status).trim()) {
      return res.status(400).json({
        success: false,
        message: "Application status is required.",
      });
    }

    const application =
      await jobApplicationService.updateApplicationStatus(
        applicationId,
        String(status).trim(),
        adminId
      );

    return res.status(200).json({
      success: true,
      message: "Application status updated successfully.",
      application,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to update application status."
    );
  }
};

/**
 * Delete any application
 *
 * DELETE /job/application/admin/:applicationId
 *
 * Admin only.
 */
const deleteAdminApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const adminId = req.result?._id;

    if (!adminId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized. Admin authentication required.",
      });
    }

    const deletedApplication =
      await jobApplicationService.deleteApplication(
        applicationId,
        adminId,
        true
      );

    return res.status(200).json({
      success: true,
      message: "Application deleted successfully.",
      application: deletedApplication,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to delete application."
    );
  }
};

/**
 * Get application statistics
 *
 * GET /job/application/admin/stats
 *
 * Optional:
 * ?jobId=xxxxxxxx
 */
const getApplicationStats = async (req, res) => {
  try {
    const stats =
      await jobApplicationService.getApplicationStats(
        req.query.jobId || null
      );

    return res.status(200).json({
      success: true,
      message: "Application statistics fetched successfully.",
      stats,
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch application statistics."
    );
  }
};

// ============================================================
// EXPORTS
// ============================================================

module.exports = {
  // User
  applyForJob,
  getAppliedJobs,
  checkApplication,
  getApplicationById,
  deleteApplication,

  // Admin
  getAllApplications,
  getApplicationsByJob,
  updateApplicationStatus,
  deleteAdminApplication,
  getApplicationStats,
};