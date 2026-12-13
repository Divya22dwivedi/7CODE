import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

// ============================================================
// FORGOT PASSWORD
// ============================================================

export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (data, { rejectWithValue }) => {
    try {
      // data = { emailId: "..." }

      const response = await axiosClient.post(
        "/user/password/forgot",
        data
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data || error.message
      );
    }
  }
);

// ============================================================
// RESET PASSWORD
// ============================================================

export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async (
    { token, password, confirmPassword, turnstileToken },
    { rejectWithValue }
  ) => {
    try {
      const response = await axiosClient.post(
        `/user/password/reset/${token}`,
        {
          password,
          confirmPassword,
          turnstileToken,
        }
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to reset password"
      );
    }
  }
);

// ============================================================
// PASSWORD BREACH CHECK
// ============================================================

export const checkPasswordBreach = createAsyncThunk(
  "auth/checkPasswordBreach",
  async (password, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/security/password-breach-check",
        {
          password,
        }
      );

      return res.data.breached;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
          "Password breach check failed"
      );
    }
  }
);