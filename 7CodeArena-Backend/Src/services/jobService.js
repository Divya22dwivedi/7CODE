const mongoose = require("mongoose");


const Job = require("../models/jobModel");
const redisClient = require("../config/redis");
const User = require("../models/userModel");
const JobApplication = require("../models/jobApplicationModel");
const JobEligibilityCode = require("../models/jobEligibilityCodeModel");

const CACHE_KEY = "jobs:active";

class JobService {  

    // ============================================
    // Clear Redis Cache
    // ============================================

    async clearJobCache() {
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.del(CACHE_KEY);
      }
    } catch (err) {
      // Log cache error, but do NOT throw (let main DB flow succeed)
      console.error("Redis Cache Clear Error:", err.message);
    }
  }

    // ============================================
    // Create Job
    // ============================================

    async createJob(jobData, adminId) {
    // 1. Instantiating job while preventing sensitive overrides
    const job = new Job({
      ...jobData,
      createdBy: adminId,         // Guaranteed server set
      totalViews: 0,              // Reset system counters
      totalApplications: 0,
    });

    // 2. Persist to MongoDB
    const savedJob = await job.save();

    // 3. Clear relevant Redis key
    await this.clearJobCache();

    return savedJob;
  } 
 

    // ============================================
    // Update Job
    // ============================================

    async updateJob(jobId, updateData) {
  const allowedFields = [
    "title",
    "company",
    "companyLogo",
    "companyWebsite",
    "companyDescription",
    "internshipDuration",
"internshipDurationUnit",
"workingHoursPerDay",
"workingDaysPerWeek",

    "description",
    "responsibilities",
    "requirements",
    "skills",
    "perks",

    "location",
    "employmentType",
    "workMode",
    "experienceLevel",
    "category",
    "tags",
    "openings",

    "salaryMin",
    "salaryMax",
    "salaryCurrency",

    "minimumCGPA",
    "eligibleCourses",
    "eligibleBranches",
    "eligibleBatches",
    "minimumAge",
    "maximumAge",
    "minimumBattleArenaLevel",

    "applicationDeadline",
    "applyLink",
    "externalApplication",

    "featured",
    "verified",
    "isActive",
  ];

  const filteredData = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(updateData, field)) {
      filteredData[field] = updateData[field];
    }
  }

  const updatedJob = await Job.findByIdAndUpdate(
    jobId,
    filteredData,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedJob) {
    throw new Error("Job not found");
  }

  await this.clearJobCache();

  return updatedJob;
}

    // ============================================
    // Delete Job
    // ============================================

    async deleteJob(jobId) {
  const deletedJob = await Job.findByIdAndDelete(jobId);

  if (!deletedJob) {
    throw new Error("Job not found");
  }

  await this.clearJobCache();

  return deletedJob;
}

    // ============================================
    // Get All Jobs (User)
    // ============================================

    async getAllJobs(page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    // Check Redis only for first page
    if (page === 1) {
        const cachedJobs = await redisClient.get(CACHE_KEY);

        if (cachedJobs) {
            console.log("✅ Jobs Served From Redis");

            return {
                jobs: JSON.parse(cachedJobs),
                totalPages: 1,
                currentPage: 1
            };
        }
    }

    console.log("📦 Fetching Jobs From MongoDB");

    const filter = {
        isActive: true,
        applicationDeadline: {
            $gte: new Date()
        }
    };

    const [jobs, totalJobs] = await Promise.all([
        Job.find(filter)
            .sort({
                featured: -1,
                createdAt: -1
            })
            .skip(skip)
            .limit(limit)
            .lean(),

        Job.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalJobs / limit);

    if (page === 1) {
        await redisClient.set(
            CACHE_KEY,
            JSON.stringify(jobs),
            {
                EX: 60 * 60
            }
        );
    }

    return {
        jobs,
        totalJobs,
        totalPages,
        currentPage: page
    };
}

    // ============================================
    // Get All Jobs (Admin)
    // ============================================

    async getAllJobsForAdmin() {
  return await Job.find()
    .populate(
      "createdBy",
      "username email profilePicture"
    )
    .sort({
      createdAt: -1,
    });
}

    // ============================================================
// Get Job By Id
// ============================================================

async getJobById(jobId) {
  console.log("📦 Fetching Job From MongoDB:", jobId);

  const job = await Job.findById(jobId);

  if (!job) {
    throw new Error("Job not found");
  }

  return job;
}

// ============================================================
// Search Jobs
// ============================================================

async searchJobs(query) {

    const {

        page = 1,
        limit = 10,

        search,
        company,
        location,
        employmentType,
        workMode,
        experienceLevel,
        category,
        featured,

        sort = "latest"

    } = query;

    const filter = {

        isActive: true,
        status: "Open"

    };



    // ===========================
    // Search
    // ===========================

    if (search) {

        filter.$or = [

            {
                title: {
                    $regex: search,
                    $options: "i"
                }
            },

            {
                company: {
                    $regex: search,
                    $options: "i"
                }
            },

            {
                skills: {
                    $regex: search,
                    $options: "i"
                }
            }

        ];

    }



    // ===========================
    // Filters
    // ===========================

    if (company)
        filter.company = company;

    if (location)
        filter.location = location;

    if (employmentType)
        filter.employmentType = employmentType;

    if (workMode)
        filter.workMode = workMode;

    if (experienceLevel)
        filter.experienceLevel = experienceLevel;

    if (category)
        filter.category = category;

    if (featured !== undefined)
        filter.featured = featured === "true";



    // ===========================
    // Sorting
    // ===========================

    let sortOption = {};

    switch (sort) {

        case "oldest":
            sortOption = {
                createdAt: 1
            };
            break;

        case "salaryHigh":
            sortOption = {
                salaryMax: -1
            };
            break;

        case "salaryLow":
            sortOption = {
                salaryMin: 1
            };
            break;

        case "deadline":
            sortOption = {
                applicationDeadline: 1
            };
            break;

        default:
            sortOption = {
                featured: -1,
                createdAt: -1
            };

    }



    // ===========================
    // Pagination
    // ===========================

    const skip = (Number(page) - 1) * Number(limit);



    const [jobs, total] = await Promise.all([

        Job.find(filter)
            .sort(sortOption)
            .skip(skip)
            .limit(Number(limit))
            .lean(),

        Job.countDocuments(filter)

    ]);



    return {

        total,

        currentPage: Number(page),

        totalPages: Math.ceil(total / limit),

        jobs

    };

}

// ============================================================
// Apply Job
// ============================================================

// ============================================================
// Apply Job (Transaction)
// ============================================================

async applyJob(userId, jobId, data) {

    const session = await mongoose.startSession();

    try {

        session.startTransaction();

        const {
            resume,
            coverLetter,
            eligibilityCode
        } = data;

        // ----------------------------------
        // Check Job
        // ----------------------------------

        const job = await Job.findOne({
            _id: jobId,
            isActive: true,
            status: "Open"
        }).session(session);

        if (!job) {
            throw new Error("Job not found");
        }

        // ----------------------------------
        // Already Applied
        // ----------------------------------

        const alreadyApplied = await JobApplication.findOne({
            user: userId,
            job: jobId
        }).session(session);

        if (alreadyApplied) {
            throw new Error("You have already applied for this job.");
        }

        // ----------------------------------
        // User
        // ----------------------------------

        const user = await User.findById(userId)
            .session(session);

        if (!user) {
            throw new Error("User not found");
        }

        // ----------------------------------
        // Eligibility Code
        // ----------------------------------

        let bypassLevelRequirement = false;

        if (eligibilityCode) {

            const code = await JobEligibilityCode.findOne({

                job: jobId,

                user: userId,

                code: eligibilityCode,

                isUsed: false

            }).session(session);

            if (code) {

                bypassLevelRequirement = true;

                code.isUsed = true;

                code.usedAt = new Date();

                await code.save({ session });

            }

        }

        // ----------------------------------
        // Battle Level Validation
        // ----------------------------------

        if (
            !bypassLevelRequirement &&
            user.battleArenaLevel < job.minimumBattleArenaLevel
        ) {

            throw new Error(
                `Battle Arena Level ${job.minimumBattleArenaLevel} required.`
            );

        }

        // ----------------------------------
        // Create Application
        // ----------------------------------

        const [application] = await JobApplication.create([{

            user: userId,

            job: jobId,

            resume,

            coverLetter,

            appliedAt: new Date()

        }], { session });

        // ----------------------------------
        // Increase Job Count
        // ----------------------------------

        await Job.findByIdAndUpdate(

            jobId,

            {
                $inc: {
                    totalApplications: 1
                }
            },

            {
                session
            }

        );

        // ----------------------------------
        // Commit
        // ----------------------------------

        await session.commitTransaction();
        await redisClient.del("jobs:active");
await redisClient.del(`jobs:${jobId}`);
await redisClient.del(`jobs:user:${userId}:applied`);

        session.endSession();

        return application;

    } catch (err) {

        await session.abortTransaction();

        session.endSession();

        throw err;

    }

}

// ============================================================
// Get Applied Jobs
// ============================================================

async getAppliedJobs(userId) {

    const applications = await JobApplication.find({
        user: userId
    })
    .populate({
        path: "job"
    })
    .sort({
        createdAt: -1
    })
    .lean();

    return applications.filter(
        (application) => application.job
    );
}

// ============================================================
// Save Job
// ============================================================

async saveJob(userId, jobId) {

    const job = await Job.findOne({
        _id: jobId,
        isActive: true,
        status: "Open"
    });

    if (!job) {
        throw new Error("Job not found");
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    if (user.savedJobs.includes(jobId)) {
        throw new Error("Job already saved.");
    }

    user.savedJobs.push(jobId);

    await user.save();

    await redisClient.del(`jobs:user:${userId}:saved`);

    return {
        message: "Job saved successfully."
    };

}



// ============================================================
// Unsave Job
// ============================================================

async unsaveJob(userId, jobId) {

    const user = await User.findById(userId);

    if (!user) {
        throw new Error("User not found");
    }

    user.savedJobs = user.savedJobs.filter(
        id => id.toString() !== jobId
    );

    await user.save();

    await redisClient.del(`jobs:user:${userId}:saved`);

    return {
        message: "Job removed from saved list."
    };

}



// ============================================================
// Get Saved Jobs
// ============================================================

async getSavedJobs(userId) {

    const CACHE_KEY = `jobs:user:${userId}:saved`;

    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Saved Jobs Served From Redis");

        return JSON.parse(cached);

    }

    const user = await User.findById(userId)
        .populate({

            path: "savedJobs",

            match: {

                isActive: true,
                status: "Open"

            }

        })
        .lean();

    if (!user) {
        throw new Error("User not found");
    }

    const jobs = user.savedJobs.filter(Boolean);

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(jobs),

        {
            EX: 60 * 60
        }

    );

    return jobs;

}

// ============================================================
// Get Featured Jobs
// ============================================================

async getFeaturedJobs(limit = 10) {

    const CACHE_KEY = `jobs:featured:${limit}`;

    // Redis
    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Featured Jobs From Redis");

        return JSON.parse(cached);

    }

    const jobs = await Job.find({

        isActive: true,

        status: "Open",

        featured: true

    })

    .sort({

        priority: -1,

        createdAt: -1

    })

    .limit(Number(limit))

    .lean();

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(jobs),

        {

            EX: 60 * 60

        }

    );

    return jobs;

}

// ============================================================
// Get Similar Jobs
// ============================================================

async getSimilarJobs(jobId, limit = 6) {

    const CACHE_KEY = `jobs:${jobId}:similar`;

    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Similar Jobs From Redis");

        return JSON.parse(cached);

    }

    const currentJob = await Job.findById(jobId).lean();

    if (!currentJob) {

        throw new Error("Job not found");

    }

    const jobs = await Job.find({

        _id: {

            $ne: jobId

        },

        isActive: true,

        status: "Open",

        $or: [

            {

                category: currentJob.category

            },

            {

                company: currentJob.company

            },

            {

                employmentType: currentJob.employmentType

            },

            {

                workMode: currentJob.workMode

            },

            {

                skills: {

                    $in: currentJob.skills

                }

            }

        ]

    })

    .sort({

        featured: -1,

        createdAt: -1

    })

    .limit(Number(limit))

    .lean();

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(jobs),

        {

            EX: 60 * 30

        }

    );

    return jobs;

}

// ============================================================
// Get Recommended Jobs
// ============================================================

async getRecommendedJobs(userId, limit = 10) {

    const CACHE_KEY = `jobs:user:${userId}:recommended`;

    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Recommended Jobs From Redis");

        return JSON.parse(cached);

    }

    const user = await User.findById(userId).lean();

    if (!user) {
        throw new Error("User not found");
    }

    // Applied Jobs
    const applied = await JobApplication.find({
        user: userId
    }).select("job");

    const appliedIds = applied.map(a => a.job);

    const savedIds = user.savedJobs || [];

    const jobs = await Job.find({

        isActive: true,

        status: "Open",

        _id: {
            $nin: [
                ...appliedIds,
                ...savedIds
            ]
        },

        $or: [

            {
                skills: {
                    $in: user.skills || []
                }
            },

            {
                category: {
                    $in: user.preferredCategories || []
                }
            },

            {
                location: user.preferredLocation
            },

            {
                workMode: user.preferredWorkMode
            },

            {
                experienceLevel: user.experienceLevel
            }

        ]

    })

    .sort({

        featured: -1,

        createdAt: -1

    })

    .limit(Number(limit))

    .lean();

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(jobs),

        {

            EX: 60 * 30

        }

    );

    return jobs;

}

// ============================================================
// Get Referral Jobs
// ============================================================

async getReferralJobs(limit = 10) {

    const CACHE_KEY = `jobs:referral:${limit}`;

    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Referral Jobs From Redis");

        return JSON.parse(cached);

    }

    const jobs = await Job.find({

        isReferral: true,

        isActive: true,

        status: "Open"

    })

    .sort({

        featured: -1,

        createdAt: -1

    })

    .limit(Number(limit))

    .lean();

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(jobs),

        {

            EX: 60 * 60

        }

    );

    return jobs;

}

// ============================================================
// Validate Battle Arena Level
// ============================================================

async validateBattleArenaLevel(userId, jobId) {

    const [user, job] = await Promise.all([

        User.findById(userId).select("battleArenaLevel"),

        Job.findById(jobId).select(
            "minimumBattleArenaLevel title"
        )

    ]);

    if (!user) {
        throw new Error("User not found");
    }

    if (!job) {
        throw new Error("Job not found");
    }

    const eligible =
        user.battleArenaLevel >= job.minimumBattleArenaLevel;

    return {

        eligible,

        userLevel: user.battleArenaLevel,

        requiredLevel: job.minimumBattleArenaLevel,

        remainingLevels: Math.max(
            0,
            job.minimumBattleArenaLevel - user.battleArenaLevel
        )

    };

}

// ============================================================
// Validate Eligibility Code
// ============================================================

async validateEligibilityCode(userId, jobId, code) {

    if (!code) {
        throw new Error("Eligibility code is required.");
    }

    const eligibilityCode = await JobEligibilityCode.findOne({

        user: userId,

        job: jobId,

        code,

        isUsed: false

    });

    if (!eligibilityCode) {

        return {

            valid: false,

            message: "Invalid eligibility code."

        };

    }

    if (
        eligibilityCode.expiresAt &&
        eligibilityCode.expiresAt < new Date()
    ) {

        return {

            valid: false,

            message: "Eligibility code has expired."

        };

    }

    return {

        valid: true,

        message: "Eligibility code verified."

    };

}

// ============================================================
// Get Job Analytics - Admin
// ============================================================

async getJobAnalytics(jobId) {

    if (!mongoose.Types.ObjectId.isValid(jobId)) {
        throw new Error("Invalid job ID");
    }

    const job = await Job.findById(jobId)
        .select(`
            title
            company
            status
            isActive
            totalViews
            totalApplications
            createdAt
            applicationDeadline
        `)
        .lean();

    if (!job) {
        throw new Error("Job not found");
    }

    const [
        totalApplications,
        applicationsByStatus,
        applicationsByDate
    ] = await Promise.all([

        // ----------------------------------
        // Total Applications
        // ----------------------------------

        JobApplication.countDocuments({
            job: jobId
        }),

        // ----------------------------------
        // Application Status Breakdown
        // ----------------------------------

        JobApplication.aggregate([

            {
                $match: {
                    job: new mongoose.Types.ObjectId(jobId)
                }
            },

            {
                $group: {
                    _id: "$status",
                    count: {
                        $sum: 1
                    }
                }
            },

            {
                $sort: {
                    count: -1
                }
            }

        ]),

        // ----------------------------------
        // Applications Per Day
        // ----------------------------------

        JobApplication.aggregate([

            {
                $match: {
                    job: new mongoose.Types.ObjectId(jobId)
                }
            },

            {
                $group: {

                    _id: {
                        $dateToString: {
                            format: "%Y-%m-%d",
                            date: "$appliedAt"
                        }
                    },

                    count: {
                        $sum: 1
                    }

                }
            },

            {
                $sort: {
                    _id: 1
                }
            }

        ])

    ]);

    const views = job.totalViews || 0;

    const applicationRate =
        views > 0
            ? Number(
                ((totalApplications / views) * 100).toFixed(2)
            )
            : 0;

    return {

        job: {
            id: job._id,
            title: job.title,
            company: job.company,
            status: job.status,
            isActive: job.isActive,
            createdAt: job.createdAt,
            applicationDeadline: job.applicationDeadline
        },

        metrics: {

            totalViews: views,

            totalApplications,

            applicationRate

        },

        applicationsByStatus,

        applicationsByDate

    };

}


// ============================================================
// Get All Jobs Analytics - Admin
// ============================================================

async getAllJobsAnalytics() {

    const CACHE_KEY = "jobs:analytics:all";

    const cached = await redisClient.get(CACHE_KEY);

    if (cached) {

        console.log("✅ Job Analytics Served From Redis");

        return JSON.parse(cached);

    }

    const [

        totalJobs,
        activeJobs,
        openJobs,
        closedJobs,
        totalApplications,
        totalViews

    ] = await Promise.all([

        Job.countDocuments(),

        Job.countDocuments({
            isActive: true
        }),

        Job.countDocuments({
            isActive: true,
            status: "Open"
        }),

        Job.countDocuments({
            status: "Closed"
        }),

        JobApplication.countDocuments(),

        Job.aggregate([

            {
                $group: {
                    _id: null,
                    total: {
                        $sum: {
                            $ifNull: [
                                "$totalViews",
                                0
                            ]
                        }
                    }
                }
            }

        ])

    ]);

    const result = {

        totalJobs,

        activeJobs,

        openJobs,

        closedJobs,

        totalApplications,

        totalViews:
            totalViews[0]?.total || 0

    };

    await redisClient.set(

        CACHE_KEY,

        JSON.stringify(result),

        {
            EX: 60 * 10
        }

    );

    return result;

}


// ============================================================
// Open Job
// ============================================================

async openJob(jobId) {

    const job = await Job.findById(jobId);

    if (!job) {
        throw new Error("Job not found");
    }

    if (job.isActive && job.status === "Open") {

        throw new Error("Job is already open.");

    }

    job.isActive = true;
    job.status = "Open";

    await job.save();

    // ----------------------------------
    // Clear Job Caches
    // ----------------------------------

    await Promise.all([

        redisClient.del("jobs:active"),

        redisClient.del("jobs:featured"),

        redisClient.del("jobs:referral"),

        redisClient.del("jobs:analytics:all"),

        redisClient.del(`jobs:${jobId}`),

        redisClient.del(`jobs:${jobId}:similar`)

    ]);

    return job;

}


// ============================================================
// Close Job
// ============================================================

async closeJob(jobId) {

    const job = await Job.findById(jobId);

    if (!job) {
        throw new Error("Job not found");
    }

    if (!job.isActive || job.status === "Closed") {

        throw new Error("Job is already closed.");

    }

    job.isActive = false;
    job.status = "Closed";

    await job.save();

    // ----------------------------------
    // Clear Job Caches
    // ----------------------------------

    await Promise.all([

        redisClient.del("jobs:active"),

        redisClient.del("jobs:featured"),

        redisClient.del("jobs:referral"),

        redisClient.del("jobs:analytics:all"),

        redisClient.del(`jobs:${jobId}`),

        redisClient.del(`jobs:${jobId}:similar`)

    ]);

    return job;

}

}

module.exports = new JobService();