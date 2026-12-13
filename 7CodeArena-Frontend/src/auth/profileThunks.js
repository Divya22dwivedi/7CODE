import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";
import toast from "react-hot-toast";

// ============================================================
// UPDATE PROFILE
// ============================================================

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (updates, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(
        "/user/profile/update",
        updates
      );

      return response.data.user;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to update profile";

      return rejectWithValue(message);
    }
  }
);

// ============================================================
// UPDATE AVATAR
// ============================================================

export const updateAvatar = createAsyncThunk(
  "auth/updateAvatar",
  async (avatarBase64, { rejectWithValue }) => {
    try {
      const response = await axiosClient.put(
        "/user/update-avatar",
        {
          avatar: avatarBase64,
        }
      );

      toast.success(
        "Avatar Updated successfully!"
      );

      return response.data.user;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to update avatar";

      toast.error(message);

      return rejectWithValue(message);
    }
  }
);

// ============================================================
// DELETE AVATAR
// ============================================================

export const deleteAvatar = createAsyncThunk(
  "auth/deleteAvatar",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.delete(
        "/user/delete-avatar"
      );

      toast.success(
        "Avatar Deleted successfully!"
      );

      return response.data.user;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        "Failed to Delete avatar";

      toast.error(message);

      return rejectWithValue(message);
    }
  }
);

// ============================================================
// OTHER USER PROFILE
// ============================================================

export const fetchOtherUserProfile = createAsyncThunk(
  "auth/fetchProfile",
  async (username, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get(
        `/user/${username}`
      );

      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data ||
          "User not found"
      );
    }
  }
);

// ============================================================
// USER STATS
// ============================================================

export const fetchUserStats = createAsyncThunk(
  "auth/fetchUserStats",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/user/stats"
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
          "Failed to fetch user stats"
      );
    }
  }
);