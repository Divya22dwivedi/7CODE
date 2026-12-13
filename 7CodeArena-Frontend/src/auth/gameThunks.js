import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

// ============================================================
// CREATE GAME SESSION
// ============================================================

export const createGameSession = createAsyncThunk(
  "auth/createGameSession",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/user/session/create"
      );

      return res.data.currentSession;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.error ||
          "Session creation failed"
      );
    }
  }
);