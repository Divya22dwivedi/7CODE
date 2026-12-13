const mongoose = require("mongoose");

const jobApplicationSchema = new mongoose.Schema(
  {
    // ============================================================
    // APPLICANT / JOB
    // ============================================================

    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
      index: true,
    },

    // ============================================================
    // PERSONAL INFORMATION
    // ============================================================

    fullName: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    dateOfBirth: {
      type: Date,
      default: null,
    },

    currentLocation: {
      type: String,
      default: "",
      trim: true,
    },

    // ============================================================
    // IDENTITY INFORMATION
    // ============================================================

    aadhaarNumber: {
      type: String,
      required: true,
      trim: true,
    },

    isAppearingStudent: {
      type: String,
      enum: ["yes", "no"],
      required: true,
    },

    // ============================================================
    // EDUCATION
    // ============================================================

    college: {
      type: String,
      required: true,
      trim: true,
    },

    course: {
      type: String,
      required: true,
      trim: true,
    },

    branch: {
      type: String,
      required: true,
      trim: true,
    },

    graduationYear: {
      type: Number,
      required: true,
    },

    cgpa: {
      type: Number,
      required: true,
      min: 0,
      max: 10,
    },

    // ============================================================
    // FILES
    // ============================================================

    resume: {
  public_id: {
    type: String,
    required: true,
  },

  url: {
    type: String,
    required: true,
  },
},

currentPhoto: {
  public_id: {
    type: String,
    required: true,
  },

  url: {
    type: String,
    required: true,
  },
},

    // ============================================================
    // PROFESSIONAL LINKS
    // ============================================================

    github: {
      type: String,
      default: "",
      trim: true,
    },

    linkedin: {
      type: String,
      default: "",
      trim: true,
    },

    portfolio: {
      type: String,
      default: "",
      trim: true,
    },

    // ============================================================
    // COVER LETTER
    // ============================================================

    coverLetter: {
      type: String,
      default: "",
      trim: true,
    },

    // ============================================================
    // BATTLE ARENA ELIGIBILITY
    // ============================================================

    eligibilityCode: {
      type: String,
      default: "",
      trim: true,
    },

    eligibilityCodeUsed: {
      type: Boolean,
      default: false,
    },

    eligibilityBypassed: {
      type: Boolean,
      default: false,
    },

    // ============================================================
    // 7CODEARENA COMMUNITY VERIFICATION
    // ============================================================

    instagramUsername: {
      type: String,
      required: true,
      trim: true,
    },

    socialLinkedin: {
      type: String,
      required: true,
      trim: true,
    },

    joinedWhatsappChannel: {
      type: Boolean,
      required: true,
      default: false,
    },

    // ============================================================
    // APPLICATION STATUS
    // ============================================================

    status: {
      type: String,
      enum: [
        "Applied",
        "Under Review",
        "Shortlisted",
        "Interview Scheduled",
        "Selected",
        "Rejected",
        "Withdrawn",
      ],
      default: "Applied",
      index: true,
    },

    // ============================================================
    // ADMIN / RECRUITER INFORMATION
    // ============================================================

    adminNotes: {
      type: String,
      default: "",
      trim: true,
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    interviewDate: {
      type: Date,
      default: null,
    },

    // ============================================================
    // APPLICATION DATE
    // ============================================================

    appliedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);


// ============================================================
// PREVENT DUPLICATE APPLICATIONS
// ============================================================

jobApplicationSchema.index(
  {
    applicant: 1,
    job: 1,
  },
  {
    unique: true,
  }
);


// ============================================================
// USEFUL ADMIN QUERY INDEX
// ============================================================

jobApplicationSchema.index({
  job: 1,
  status: 1,
  appliedAt: -1,
});


// ============================================================
// USEFUL USER QUERY INDEX
// ============================================================

jobApplicationSchema.index({
  applicant: 1,
  appliedAt: -1,
});


module.exports = mongoose.model(
  "JobApplication",
  jobApplicationSchema
);