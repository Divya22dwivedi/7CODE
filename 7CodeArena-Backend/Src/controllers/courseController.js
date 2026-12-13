// controllers/courseController.js

const courseService = require("../services/courseService");

/* -------------------------------------------------- */
/* 1. GET ALL COURSES WITH FILTERS & SEARCH */
/* -------------------------------------------------- */
exports.getCourses = async (req, res) => {
  try {
    const result = await courseService.listCourses(req.query);
    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    console.error("Get Courses Controller Error:", err);
    return res.status(500).json({
      success: false,
      message: "Internal server error fetching courses",
      error: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 2. GET SINGLE COURSE BY ID */
/* -------------------------------------------------- */
exports.getCourseById = async (req, res) => {
  try {
    const course = await courseService.getCourseById(req.params.id);
    return res.status(200).json({
      success: true,
      data: course,
    });
  } catch (err) {
    const statusCode = err.message === "Course not found" ? 404 : 500;
    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 3. COMPARE COURSES (POST /courses/compare) */
/* -------------------------------------------------- */
exports.compareCourses = async (req, res) => {
  try {
    const { courseIds } = req.body; // e.g. ["id1", "id2", "id3"]
    const comparisonData = await courseService.compareCourses(courseIds);

    return res.status(200).json({
      success: true,
      count: comparisonData.length,
      data: comparisonData,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 4. CREATE COURSE (ADMIN) */
/* -------------------------------------------------- */
exports.createCourse = async (req, res) => {
  try {
    const adminId = req.result?._id || req.user?._id;
    const course = await courseService.createCourse(req.body, adminId);

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course,
    });
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: "Validation failed while creating course",
      error: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 5. UPDATE COURSE (ADMIN) */
/* -------------------------------------------------- */
exports.updateCourse = async (req, res) => {
  try {
    const updated = await courseService.updateCourse(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: updated,
    });
  } catch (err) {
    const statusCode = err.message === "Course not found" ? 404 : 400;
    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 6. DELETE COURSE (ADMIN) */
/* -------------------------------------------------- */
exports.deleteCourse = async (req, res) => {
  try {
    await courseService.deleteCourse(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Course deleted successfully",
    });
  } catch (err) {
    const statusCode = err.message === "Course not found" ? 404 : 500;
    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 7. GET ADMIN COURSES (WITH PAGINATION) */
/* -------------------------------------------------- */
exports.getCoursesForAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const result = await courseService.listAdminCourses(page, limit);

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve courses for admin panel",
      error: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 8. ADD REVIEW */
/* -------------------------------------------------- */
exports.addReview = async (req, res) => {
  try {
    const { courseId, rating, comment } = req.body;
    const userId = req.result?._id || req.user?._id;
    const userName = req.result?.name || req.user?.name;

    if (!courseId || !rating || !comment) {
      return res.status(400).json({
        success: false,
        message: "courseId, rating, and comment are required",
      });
    }

    const review = await courseService.addReview(
      courseId,
      userId,
      userName,
      rating,
      comment
    );

    return res.status(201).json({
      success: true,
      message: "Review added successfully",
      data: review,
    });
  } catch (err) {
    const statusCode =
      err.message === "Course not found"
        ? 404
        : err.message.includes("already reviewed")
        ? 400
        : 500;

    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};

/* -------------------------------------------------- */
/* 9. GET COURSE REVIEWS */
/* -------------------------------------------------- */
exports.getCourseReviews = async (req, res) => {
  try {
    const reviews = await courseService.getReviews(req.params.id);

    return res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (err) {
    const statusCode = err.message === "Course not found" ? 404 : 500;
    return res.status(statusCode).json({
      success: false,
      message: err.message,
    });
  }
};