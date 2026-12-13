const jobService = require("../services/jobService");

// =====================================================
// Create Job
// =====================================================

exports.createJob = async (req, res) => {
  try {
    // adminMiddleware stores authenticated user in req.result
    if (!req.result?._id) {
      return res.status(401).json({
        error: "Unauthorized access",
      });
    }

    const job = await jobService.createJob(
      req.body,
      req.result._id
    );

    return res.status(201).json({
      message: "Job created successfully",
      job,
    });
  } catch (err) {
    console.error("Create Job Controller Error:", err);

    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map(
        (e) => e.message
      );

      return res.status(400).json({
        error: messages.join(", "),
      });
    }

    console.error("Create Job Error:", err);

    return res.status(500).json({
      error: "An error occurred while creating the job",
    });
  }
};

// =====================================================
// Get All Jobs (User)
// =====================================================

exports.getAllJobs = async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const result = await jobService.getAllJobs(
            page,
            limit
        );

        return res.status(200).json(result);

    } catch (err) {
        console.error("Get Jobs Error:", err);

        return res.status(500).json({
            error: err.message
        });
    }
};

// =====================================================
// Get All Jobs (Admin)
// =====================================================

exports.getAllJobsForAdmin = async (req, res) => {
  try {
    // adminMiddleware sets req.result
    if (!req.result?._id) {
      return res.status(401).json({
        error: "Unauthorized access",
      });
    }

    const jobs = await jobService.getAllJobsForAdmin();

    return res.status(200).json({
      message: "Jobs fetched successfully",
      jobs,
    });
  } catch (err) {
    console.error("Admin Get Jobs Error:", err);

    return res.status(500).json({
      error: "An error occurred while fetching jobs",
    });
  }
};

// =====================================================
// Update Job
// =====================================================

exports.updateJob = async (req, res) => {
  try {
    // adminMiddleware sets the authenticated admin here
    if (!req.result?._id) {
      return res.status(401).json({
        error: "Unauthorized access",
      });
    }

    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({
        error: "Job ID is required",
      });
    }

    const updatedJob = await jobService.updateJob(
      jobId,
      req.body
    );

    return res.status(200).json({
      message: "Job updated successfully",
      job: updatedJob,
    });
  } catch (err) {
    console.error("Update Job Error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({
        error: err.message,
      });
    }

    if (err.name === "ValidationError") {
      const messages = Object.values(err.errors).map(
        (error) => error.message
      );

      return res.status(400).json({
        error: messages.join(", "),
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        error: "Invalid Job ID",
      });
    }

    return res.status(400).json({
      error: err.message,
    });
  }
};

// =====================================================
// Delete Job
// =====================================================

exports.deleteJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({
        error: "Job ID is required",
      });
    }

    await jobService.deleteJob(jobId);

    return res.status(200).json({
      message: "Job deleted successfully",
    });
  } catch (err) {
    console.error("Delete Job Error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({
        error: "Job not found",
      });
    }

    if (err.name === "CastError") {
      return res.status(400).json({
        error: "Invalid Job ID",
      });
    }

    return res.status(500).json({
      error: err.message,
    });
  }
};

exports.getJobById = async (req, res) => {
  try {
    const { jobId } = req.params;

    if (!jobId) {
      return res.status(400).json({
        error: "Job ID is required",
      });
    }

    const job = await jobService.getJobById(jobId);

    return res.status(200).json({
      job,
    });
  } catch (err) {
    console.error("Get Job By Id Error:", err);

    if (err.message === "Job not found") {
      return res.status(404).json({
        error: "Job not found",
      });
    }

    return res.status(500).json({
      error: err.message,
    });
  }
};


// =====================================================
// Search Jobs
// =====================================================

exports.searchJobs = async (req, res) => {

    try {

        const jobs = await jobService.searchJobs(
            req.query
        );

        return res.status(200).json(jobs);

    } catch (err) {

        console.error("Search Jobs Error:", err);

        return res.status(500).json({
            error: err.message
        });

    }

};

exports.applyJob = async (req, res) => {

    try {

        const application = await jobService.applyJob(

            req.user._id,
            req.params.jobId,
            req.body

        );

        return res.status(201).json({

            success: true,

            message: "Job applied successfully.",

            application

        });

    } catch (err) {

        console.error("Apply Job Error:", err);

        switch (err.message) {

            case "Job not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            case "User not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            case "You have already applied for this job.":
                return res.status(409).json({
                    success: false,
                    error: err.message
                });

            default:

                if (err.message.includes("Battle Arena Level")) {

                    return res.status(403).json({
                        success: false,
                        error: err.message
                    });

                }

                return res.status(500).json({
                    success: false,
                    error: err.message
                });

        }

    }

};


// =====================================================
// Get Applied Jobs
// =====================================================

exports.getAppliedJobs = async (req, res) => {

    try {

        const jobs = await jobService.getAppliedJobs(
            req.user._id
        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    } catch (err) {

        console.error("Get Applied Jobs Error:", err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};

// =====================================================
// Save Job
// =====================================================

exports.saveJob = async (req, res) => {

    try {

        const response = await jobService.saveJob(

            req.user._id,
            req.params.jobId

        );

        return res.status(200).json({

            success: true,

            ...response

        });

    } catch (err) {

        console.error("Save Job Error:", err);

        switch (err.message) {

            case "Job not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            case "User not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            case "Job already saved.":
                return res.status(409).json({
                    success: false,
                    error: err.message
                });

            default:
                return res.status(500).json({
                    success: false,
                    error: err.message
                });

        }

    }

};



// =====================================================
// Unsave Job
// =====================================================

exports.unsaveJob = async (req, res) => {

    try {

        const response = await jobService.unsaveJob(

            req.user._id,
            req.params.jobId

        );

        return res.status(200).json({

            success: true,

            ...response

        });

    } catch (err) {

        console.error("Unsave Job Error:", err);

        switch (err.message) {

            case "User not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            default:
                return res.status(500).json({
                    success: false,
                    error: err.message
                });

        }

    }

};



// =====================================================
// Get Saved Jobs
// =====================================================

exports.getSavedJobs = async (req, res) => {

    try {

        const jobs = await jobService.getSavedJobs(
            req.user._id
        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    } catch (err) {

        console.error("Get Saved Jobs Error:", err);

        switch (err.message) {

            case "User not found":
                return res.status(404).json({
                    success: false,
                    error: err.message
                });

            default:
                return res.status(500).json({
                    success: false,
                    error: err.message
                });

        }

    }

};

// =====================================================
// Featured Jobs
// =====================================================

exports.getFeaturedJobs = async (req, res) => {

    try {

        const jobs = await jobService.getFeaturedJobs(

            req.query.limit

        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};



// =====================================================
// Similar Jobs
// =====================================================

exports.getSimilarJobs = async (req, res) => {

    try {

        const jobs = await jobService.getSimilarJobs(

            req.params.jobId,

            req.query.limit

        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};

// =====================================================
// Recommended Jobs
// =====================================================

exports.getRecommendedJobs = async (req, res) => {

    try {

        const jobs = await jobService.getRecommendedJobs(

            req.user._id,

            req.query.limit

        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};


// =====================================================
// Referral Jobs
// =====================================================

exports.getReferralJobs = async (req, res) => {

    try {

        const jobs = await jobService.getReferralJobs(

            req.query.limit

        );

        return res.status(200).json({

            success: true,

            count: jobs.length,

            jobs

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};

// =====================================================
// Validate Battle Arena Level
// =====================================================

exports.validateBattleArenaLevel = async (req, res) => {

    try {

        const result =
            await jobService.validateBattleArenaLevel(

                req.user._id,

                req.params.jobId

            );

        return res.status(200).json({

            success: true,

            ...result

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};




// =====================================================
// Validate Eligibility Code
// =====================================================

exports.validateEligibilityCode = async (req, res) => {

    try {

        const result =
            await jobService.validateEligibilityCode(

                req.user._id,

                req.params.jobId,

                req.body.code

            );

        return res.status(200).json({

            success: true,

            ...result

        });

    }

    catch (err) {

        console.error(err);

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};

// ============================================================
// GET JOB ANALYTICS - ADMIN
// ============================================================

exports.getJobAnalytics = async (req, res) => {

    try {

        const { jobId } = req.params;

        const analytics =
            await jobService.getJobAnalytics(jobId);

        return res.status(200).json({

            success: true,

            analytics

        });

    } catch (err) {

        console.error(
            "Get Job Analytics Error:",
            err
        );

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// GET ALL JOBS ANALYTICS - ADMIN
// ============================================================

exports.getAllJobsAnalytics = async (req, res) => {

    try {

        const analytics =
            await jobService.getAllJobsAnalytics();

        return res.status(200).json({

            success: true,

            analytics

        });

    } catch (err) {

        console.error(
            "Get All Jobs Analytics Error:",
            err
        );

        return res.status(500).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// OPEN JOB - ADMIN
// ============================================================

exports.openJob = async (req, res) => {

    try {

        const { jobId } = req.params;

        const job =
            await jobService.openJob(jobId);

        return res.status(200).json({

            success: true,

            message: "Job opened successfully",

            job

        });

    } catch (err) {

        console.error(
            "Open Job Error:",
            err
        );

        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};



// ============================================================
// CLOSE JOB - ADMIN
// ============================================================

exports.closeJob = async (req, res) => {

    try {

        const { jobId } = req.params;

        const job =
            await jobService.closeJob(jobId);

        return res.status(200).json({

            success: true,

            message: "Job closed successfully",

            job

        });

    } catch (err) {

        console.error(
            "Close Job Error:",
            err
        );

        return res.status(400).json({

            success: false,

            error: err.message

        });

    }

};