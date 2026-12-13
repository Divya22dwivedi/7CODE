// services/courseService.js

const Course = require("../models/courseModel");
const redisClient = require("../config/redis");
const crypto = require("crypto");

const CACHE_PREFIX = "courses:";
const CACHE_TTL = 60 * 60 * 3; // 3 Hours

class CourseService {
  /* Helper to generate deterministic Redis keys for query combinations */
  _generateCacheKey(prefix, params = {}) {
    const sortedStr = JSON.stringify(params, Object.keys(params).sort());
    const hash = crypto.createHash("md5").update(sortedStr).digest("hex");
    return `${CACHE_PREFIX}${prefix}:${hash}`;
  }

  /* Clear all course-related keys from Redis */
  async invalidateCourseCache() {
    try {
      if (!redisClient.isReady) return;
      const keys = await redisClient.keys(`${CACHE_PREFIX}*`);
      if (keys.length > 0) {
        await redisClient.del(keys);
      }
    } catch (err) {
      console.error("Redis Cache Invalidation Failed:", err.message);
    }
  }

  /* ---------------- LIST / SEARCH / FILTER COURSES ---------------- */
  async listCourses(queryParams) {
    const {
      page = 1,
      limit = 12,
      category,
      level,
      format,
      isPaid,
      language,
      minRating,
      hasDoubtSupport,
      placementAssistance,
      maxPrice,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = queryParams;

    const cacheKey = this._generateCacheKey("list", queryParams);

    // 1. Check Redis Cache
    try {
      if (redisClient.isReady) {
        const cached = await redisClient.get(cacheKey);
        if (cached) {
          return JSON.parse(cached);
        }
      }
    } catch (err) {
      console.warn("Redis read error, skipping cache:", err.message);
    }

    // 2. Build MongoDB Query
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (level) filter.level = level;
    if (format) filter.format = format;
    if (language) filter.language = new RegExp(`^${language}$`, "i");
    if (typeof isPaid !== "undefined") filter.isPaid = isPaid === "true";
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (hasDoubtSupport === "true") filter["support.hasDoubtSupport"] = true;
    if (placementAssistance === "true") filter["careerServices.placementAssistance"] = true;

    if (maxPrice) {
      filter.$or = [
        { isPaid: false },
        { discountedPrice: { $lte: Number(maxPrice), $gt: 0 } },         { originalPrice: {$lte: Number(maxPrice) } },
      ];
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search,$options: "i" } },
        { "instructor.name": { $regex: search,$options: "i" } },
        { skillsLearned: { $in: [new RegExp(search, "i")] } },
      ];
    }

    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === "asc" ? 1 : -1;

    const skip = (Number(page) - 1) * Number(limit);

    const [courses, total] = await Promise.all([
      Course.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(Number(limit)),
      Course.countDocuments(filter),
    ]);

    const result = {
      data: courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };

    // 3. Set Redis Cache
    try {
      if (redisClient.isReady) {
        await redisClient.set(cacheKey, JSON.stringify(result), { EX: CACHE_TTL });
      }
    } catch (err) {
      console.warn("Redis write error:", err.message);
    }

    return result;
  }

  /* ---------------- COMPARE SPECIFIC COURSES ---------------- */
  async compareCourses(courseIds) {
    if (!Array.isArray(courseIds) || courseIds.length < 2) {
      throw new Error("At least two course IDs are required for comparison");
    }

    // Direct fetch of courses to compare side-by-side
    const courses = await Course.find({
      _id: { $in: courseIds },
      isActive: true,
    });

    if (courses.length === 0) {
      throw new Error("No active courses found for the given IDs");
    }

    return courses;
  }

  /* ---------------- GET SINGLE COURSE BY ID ---------------- */
  async getCourseById(courseId) {
    const cacheKey = `${CACHE_PREFIX}detail:${courseId}`;

    try {
      if (redisClient.isReady) {
        const cached = await redisClient.get(cacheKey);
        if (cached) return JSON.parse(cached);
      }
    } catch (err) {
      console.warn("Redis read error:", err.message);
    }

    const course = await Course.findById(courseId);
    if (!course) throw new Error("Course not found");

    try {
      if (redisClient.isReady) {
        await redisClient.set(cacheKey, JSON.stringify(course), { EX: CACHE_TTL });
      }
    } catch (err) {
      console.warn("Redis write error:", err.message);
    }

    return course;
  }

  /* ---------------- CREATE COURSE ---------------- */
  async createCourse(courseData, adminId) {
    const course = new Course({
      ...courseData,
      createdBy: adminId,
    });

    const saved = await course.save();
    await this.invalidateCourseCache();
    return saved;
  }

  /* ---------------- UPDATE COURSE ---------------- */
  async updateCourse(courseId, updateData) {
    const updated = await Course.findByIdAndUpdate(courseId, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updated) throw new Error("Course not found");

    await this.invalidateCourseCache();
    return updated;
  }

  /* ---------------- DELETE COURSE ---------------- */
  async deleteCourse(courseId) {
    const deleted = await Course.findByIdAndDelete(courseId);
    if (!deleted) throw new Error("Course not found");

    await this.invalidateCourseCache();
    return deleted;
  }

  /* ---------------- ADMIN LISTING ---------------- */
  async listAdminCourses(page = 1, limit = 20) {
    const skip = (Number(page) - 1) * Number(limit);

    const [courses, total] = await Promise.all([
      Course.find()
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Course.countDocuments(),
    ]);

    return {
      data: courses,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    };
  }

  /* ---------------- ADD REVIEW & UPDATE STATS ---------------- */
  async addReview(courseId, userId, userName, rating, comment) {
    const course = await Course.findById(courseId);
    if (!course) throw new Error("Course not found");

    const alreadyReviewed = course.reviews.some(
      (r) => r.user.toString() === userId.toString()
    );

    if (alreadyReviewed) {
      throw new Error("You have already reviewed this course");
    }

    const newReview = {
      user: userId,
      name: userName,
      rating: Number(rating),
      comment,
    };

    course.reviews.push(newReview);
    course.numReviews = course.reviews.length;
    course.rating =
      course.reviews.reduce((acc, item) => acc + item.rating, 0) / course.numReviews;

    await course.save();
    await this.invalidateCourseCache();
    return newReview;
  }

  /* ---------------- GET REVIEWS ---------------- */
  async getReviews(courseId) {
    const course = await Course.findById(courseId)
      .select("reviews title")
      .populate("reviews.user", "name avatar");

    if (!course) throw new Error("Course not found");
    return course.reviews;
  }
}

module.exports = new CourseService();