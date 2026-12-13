// models/courseModel.js

const mongoose = require("mongoose");

/* ---------------- REVIEW SCHEMA ---------------- */
const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    name: String, // Snapshot of user name

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    comment: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

/* ---------------- COURSE SCHEMA ---------------- */
const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    /* 🏷️ IT Course Domain Categories (Strict Enum for standardized filtering) */
    category: {
      type: String,
      required: true,
      enum: [
        "Full Stack Web Development",
        "Frontend Development",
        "Backend Development",
        "Mobile App Development",
        "Data Structures & Algorithms (DSA)",
        "System Design & Architecture",
        "Data Science & Machine Learning",
        "Artificial Intelligence & GenAI",
        "DevOps & Cloud Computing",
        "Cybersecurity & Ethical Hacking",
        "Blockchain & Web3",
        "Database Administration & Engineering",
        "Software Testing & Quality Assurance",
        "UI/UX Design & Product Design",
        "Programming Languages", // C++, Java, Python, Go, Rust fundamentals
        "Other Tech",
      ],
    },

    chapters: {
      type: Number,
      default: 0,
    },

    items: {
      type: Number,
      default: 0,
    },

    /* 🟢 Paid or Free Toggle */
    isPaid: {
      type: Boolean,
      default: true,
    },

    /* 🏷️ Pricing & Discounts */
    originalPrice: {
      type: Number,
      required: function () {
        return this.isPaid;
      },
      default: 0,
    },

    discountedPrice: {
      type: Number,
      default: 0,
    },

    currency: {
      type: String,
      enum: ["INR", "USD", "EUR"],
      default: "INR",
    },

    /* 🎟️ 7codearena Exclusive Coupon Code */
    exclusiveCoupon: {
      code: {
        type: String,
        default: "7CODEARENA",
      },
      discountPercentage: {
        type: Number,
        default: 0,
      },
      validTill: Date,
    },

    /* 👨‍🏫 Original Course Creator / Instructor Details (Jiska course hai) */
    instructor: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      bio: {
        type: String,
        default: "",
      },
      avatar: {
        type: String,
        default: "",
      },
      organization: {
        type: String, // e.g., "Chai aur Code", "100xDevs", " स्वतंत्र "
        default: "",
      },
      socialLinks: {
        youtube: String,
        twitter: String,
        website: String,
      },
    },

    /* 🛠️ User/Admin who fed/entered this record in the database */
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
    },

    /* 📚 Nested Topics & Subtopics */
    topics: [
      {
        title: {
          type: String,
          required: true,
        },
        subtopics: [String],
      },
    ],

    /* 🛠️ Projects with Detailed Descriptions */
    projects: [
      {
        title: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          default: "",
        },
        techStack: [String],
      },
    ],

    color: String,

    featured: {
      type: Boolean,
      default: false,
    },

    /* ⭐ Rating System */
    rating: {
      type: Number,
      default: 0,
    },

    numReviews: {
      type: Number,
      default: 0,
    },

    reviews: [reviewSchema],

    isActive: {
      type: Boolean,
      default: true,
    },

    /* 📊 Course Comparison & Quick Filter Fields */
    level: {
      type: String,
      enum: ["Beginner", "Intermediate", "Advanced", "All Levels"],
      default: "Beginner",
    },

    duration: {
      totalHours: { type: Number, default: 0 }, // e.g. 12.5 hours
      totalLectures: { type: Number, default: 0 }, // e.g. 45 lectures
    },

    language: {
      type: String,
      default: "Hindi",
    },

    certificateProvided: {
      type: Boolean,
      default: true,
    },

    accessType: {
      type: String,
      enum: ["Lifetime", "Subscription", "Limited"],
      default: "Lifetime",
    },

    prerequisites: [String], // e.g., ["Basic JavaScript", "HTML & CSS"]

    skillsLearned: [String], // e.g., ["React", "Express", "REST APIs"]

    /* 🎙️ Delivery Format */
    format: {
      type: String,
      enum: [
        "Self-Paced (Recorded)",
        "Live Cohort",
        "Hybrid (Live + Recorded)",
        "Bootcamp",
      ],
      default: "Self-Paced (Recorded)",
    },

    /* 📅 Batch / Schedule (Agar Live/Cohort hai) */
    batchDetails: {
      startDate: Date,
      scheduleText: { type: String, default: "" }, // e.g. "Sat - Sun, 8 PM - 10 PM IST"
    },

    /* 💬 Doubt & Community Support */
    support: {
      hasDoubtSupport: { type: Boolean, default: false },
      supportChannel: {
        type: String,
        enum: ["Discord", "Telegram", "Slack", "Dedicated Forum", "WhatsApp", "None"],
        default: "Discord",
      },
      hasLiveTaSessions: { type: Boolean, default: false }, // TA / Mentor 1:1 sessions
    },

    /* 💼 Placement & Job Assistance */
    careerServices: {
      placementAssistance: { type: Boolean, default: false }, // Resume review, mock interviews, referral
      hasMockInterviews: { type: Boolean, default: false },
      hasResumeReview: { type: Boolean, default: false },
    },

    /* 🧪 Hands-on Content Metrics */
    contentMetrics: {
      totalAssignments: { type: Number, default: 0 },
      totalQuizzes: { type: Number, default: 0 },
      sourceCodeIncluded: { type: Boolean, default: true },
      downloadableResources: { type: Boolean, default: true },
    },

    /* 🛡️ Guarantee / Refund */
    refundPolicy: {
      hasRefund: { type: Boolean, default: false },
      refundDays: { type: Number, default: 0 }, // e.g. 7 or 14 (0 if non-refundable)
      refundPolicyUrl: String,
    },

    /* ⚖️ Highlights for Fast Comparison */
    highlights: {
      pros: [String], // e.g., ["Industry-grade project", "Active Discord support"]
      cons: [String], // e.g., ["Fast-paced for complete beginners"]
    },

    /* 🏷️ UI Badges */
    badges: {
      isBestSeller: { type: Boolean, default: false },
      isTrending: { type: Boolean, default: false },
      isHandsOnHeavy: { type: Boolean, default: false }, // high project-to-theory ratio
    },

    /* 🎯 Audience Fit */
    targetAudience: [String], // e.g. ["Final year CS students", "Backend devs switching to Fullstack"]

    /* 🔄 Course Freshness */
    contentFreshness: {
      lastUpdatedYear: {
        type: Number,
        default: 2026,
      },
      techVersionsCovered: [String], // e.g. ["Next.js 15", "Node 22", "Tailwind v4"]
    },

    /* 🔗 Destination / Action URLs */
    links: {
      officialUrl: { type: String, required: true }, // jahan actual course bik raha hai
      affiliateUrl: String, // aapka referral link (agar monetization hai)
      freePreviewUrl: String, // demo video / trailer link
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

/* ⚡ Indexes for High-Performance Filters & Search */
courseSchema.index({ category: 1, isPaid: 1, level: 1 });
courseSchema.index({ "instructor.name": 1 });
courseSchema.index({ title: "text", skillsLearned: "text" });

/* 🧮 Mongoose Virtual for Comparison: Price Per Hour */
courseSchema.virtual("pricePerHour").get(function () {
  if (this.duration && this.duration.totalHours > 0) {
    const effectivePrice =
      this.discountedPrice > 0 ? this.discountedPrice : this.originalPrice;
    return Math.round(effectivePrice / this.duration.totalHours);
  }
  return 0;
});

module.exports = mongoose.model("Course", courseSchema);