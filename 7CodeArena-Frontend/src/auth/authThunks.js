import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

// ============================================================
// REGISTER
// ============================================================

export const registerUser = createAsyncThunk(
  "auth/signup",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/user/signup", userData);

      localStorage.setItem("hadSession", "true");

      return response.data.user;
    } catch (error) {
      const message =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Something went wrong";

      return rejectWithValue(message);
    }
  }
);

// ============================================================
// LOGIN
// ============================================================

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/user/login", credentials);

      localStorage.setItem("hadSession", "true");

      return response.data.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || {
          code: "UNKNOWN_ERROR",
          error: "Something went wrong",
        }
      );
    }
  }
);

// ============================================================
// USERNAME AVAILABILITY
// ============================================================

export const checkUsernameAvailability = createAsyncThunk(
  "auth/checkUsername",
  async (username, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/user/check-username", {
        params: { username },
      });

      return res.data.available;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Username check failed"
      );
    }
  }
);

// ============================================================
// EMAIL AVAILABILITY
// ============================================================

export const checkEmailAvailability = createAsyncThunk(
  "auth/checkEmail",
  async (emailId, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get("/user/check-email", {
        params: { emailId },
      });

      return res.data.available;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error || "Email check failed"
      );
    }
  }
);

// ============================================================
// CHECK AUTH
// ============================================================

export const checkAuth = createAsyncThunk(
  "auth/check",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axiosClient.get("/user/check");

      return data.user;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

// ============================================================
// LOGOUT
// ============================================================

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await axiosClient.post("/user/logout");

      localStorage.removeItem("hadSession");

      return null;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);