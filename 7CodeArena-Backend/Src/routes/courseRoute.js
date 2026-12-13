// routes/courseRoutes.js

const express = require("express");
const courseRouter = express.Router();

const courseController = require("../controllers/courseController");
const userMiddleware = require("../middlewares/userMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const requirePermission = require("../middlewares/requirePermissionMiddleware");
const {PERMISSIONS} = require("../config/permissions");

/* -------------------------------------------------- */
/* 🌐 PUBLIC / USER ROUTES                            */
/* -------------------------------------------------- */

// 1. Get courses with search, filters & pagination (?category=&level=&format=...)
courseRouter.get("/getcourses", courseController.getCourses);

// 2. Side-by-side course comparison (IDs array in body: { courseIds: ["id1", "id2"] })
// ⚠️ NOTE: Placed BEFORE '/:id' to avoid route parameter hijacking
courseRouter.post("/compare", courseController.compareCourses);

// 3. Get single course details by ID
courseRouter.get("/getcourse/:id", courseController.getCourseById);

// 4. Reviews
courseRouter.get("/getreviews/:id", courseController.getCourseReviews);
courseRouter.post("/addreviews", userMiddleware, courseController.addReview);

/* -------------------------------------------------- */
/* 🛡️ ADMIN ROUTES (RBAC Protected)                   */
/* -------------------------------------------------- */

// Create course
courseRouter.post(
  "/admin/createcourse",
  adminMiddleware,
  requirePermission(PERMISSIONS.COURSE_CREATE),
  courseController.createCourse
);

// Get all courses (including inactive/drafts) with pagination
courseRouter.get(
  "/admin/getcourses",
  adminMiddleware,
  requirePermission(PERMISSIONS.COURSE_READ),
  courseController.getCoursesForAdmin
);

// Update course
courseRouter.put(
  "/admin/updatecourse/:id",
  adminMiddleware,
  requirePermission(PERMISSIONS.COURSE_UPDATE),
  courseController.updateCourse
);

// Delete course
courseRouter.delete(
  "/admin/deletecourse/:id",
  adminMiddleware,
  requirePermission(PERMISSIONS.COURSE_DELETE),
  courseController.deleteCourse
);

module.exports = courseRouter;