import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

// ============================================================
// PUBLIC COURSES
// ============================================================

export const fetchCourses = createAsyncThunk(
  "courses/fetchCourses",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/course/getcourses"
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.error ||
          "Fetch failed"
      );
    }
  }
);

// ============================================================
// COURSE REVIEWS
// ============================================================

export const fetchCourseReviews = createAsyncThunk(
  "courses/fetchReviews",
  async (courseId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        `/course/getreviews/${courseId}`
      );

      return {
        courseId,
        reviews: res.data,
      };
    } catch (err) {
      return rejectWithValue(
        "Failed to fetch reviews"
      );
    }
  }
);

// ============================================================
// ADD REVIEW
// ============================================================

export const addReview = createAsyncThunk(
  "courses/addReview",
  async (
    { courseId, rating, comment },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosClient.post(
        "/course/addreviews",
        {
          courseId,
          rating,
          comment,
        }
      );

      return {
        courseId,
        review: res.data,
      };
    } catch (err) {
      return rejectWithValue(
        "Failed to add review"
      );
    }
  }
);

// ============================================================
// ADMIN - GET COURSES
// ============================================================

export const fetchCoursesAdmin = createAsyncThunk(
  "courses/fetchCoursesAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/course/admin/getcourse"
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        "Admin fetch failed"
      );
    }
  }
);

// ============================================================
// ADMIN - CREATE COURSE
// ============================================================

export const createCourse = createAsyncThunk(
  "courses/createCourse",
  async (courseData, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/course/admin/createcourse",
        courseData
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        "Create failed"
      );
    }
  }
);

// ============================================================
// ADMIN - UPDATE COURSE
// ============================================================

export const updateCourse = createAsyncThunk(
  "courses/updateCourse",
  async (
    { id, data },
    { rejectWithValue }
  ) => {
    try {
      const res = await axiosClient.put(
        `/course/admin/updatecourse/${id}`,
        data
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        "Update failed"
      );
    }
  }
);

// ============================================================
// ADMIN - DELETE COURSE
// ============================================================

export const deleteCourse = createAsyncThunk(
  "courses/deleteCourse",
  async (id, { rejectWithValue }) => {
    try {
      await axiosClient.delete(
        `/course/admin/deletecourse/${id}`
      );

      return id;
    } catch (err) {
      return rejectWithValue(
        "Delete failed"
      );
    }
  }
);