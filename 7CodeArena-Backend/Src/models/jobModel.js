const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    // Creator / Recruiter
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },

    // Basic Information
    title: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    companyLogo: {
      type: String,
      default: "",
    },
    companyWebsite: {
      type: String,
      default: "",
    },
    companyDescription: {
      type: String,
      default: "",
    },  

    // Job Details
    description: {
      type: String,
      required: true,
    },
    responsibilities: [{ type: String }],
    requirements: [{ type: String }],
    skills: [{ type: String }],
    perks: [{ type: String }],

    // Internship Details
internshipDuration: {
  type: Number,
  default: 0,
  min: 0,
}, 

internshipDurationUnit: {
  type: String,
  enum: ["Weeks", "Months"],
  default: "Months",
},

// Working Schedule
workingHoursPerDay: {
  type: Number,
  default: 8,
  min: 1,
  max: 24,
},

workingDaysPerWeek: {
  type: Number,
  default: 5,
  min: 1,
  max: 7,
},

    // Classification
    location: {
      type: String,
      default: "Remote",
    },
    employmentType: {
      type: String,
      enum: ["Full-Time", "Part-Time", "Internship", "Contract", "Freelance"],
      default: "Full-Time",
    },
    workMode: {
      type: String,
      enum: ["Remote", "Hybrid", "Onsite"],
      default: "Onsite",
    },
    experienceLevel: {
      type: String,
      enum: ["Fresher", "0-1 Years", "1-3 Years", "3-5 Years", "5+ Years"],
      default: "Fresher",
    },
    category: {
      type: String,
      default: "Software Development",
    },
    tags: [{ type: String }],
    openings: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Compensation
    salaryMin: {
      type: Number,
      default: 0,
    },
    salaryMax: {
      type: Number,
      default: 0,
    },
    salaryCurrency: {
      type: String,
      default: "INR",
    },

    // Eligibility Constraints
    minimumCGPA: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    eligibleCourses: [{ type: String }],
    eligibleBranches: [{ type: String }],
    eligibleBatches: [{ type: Number }],
    minimumAge: {
      type: Number,
      default: 18,
    },
    maximumAge: {
      type: Number,
      default: 100,
    },
    minimumBattleArenaLevel: {
      type: Number,
      default: 0,
    },

    // Application Logistics
    applicationDeadline: {
      type: Date,
      required: true,
    },
    applyLink: {
      type: String,
      default: "",
    },
    externalApplication: {
      type: Boolean,
      default: false,
    },

    // Status Flags
    featured: {
      type: Boolean,
      default: false,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },

    // Metrics
    totalViews: {
      type: Number,
      default: 0,
    },
    totalApplications: {
      type: Number,
      default: 0,
    },

    publishedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for common search queries
jobSchema.index({ category: 1, workMode: 1, isActive: 1 });
jobSchema.index({ company: "text", title: "text", skills: "text" });

module.exports = mongoose.model("Job", jobSchema);