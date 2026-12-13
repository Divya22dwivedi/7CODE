import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosClient from "../utils/axiosClient";

// ============================================================
// GOOGLE
// ============================================================

export const getGoogleAuthUrl = createAsyncThunk(
  "auth/getGoogleAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/auth/google/redirect"
      );

      return res.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get Google auth URL"
      );
    }
  }
);

export const loginWithGoogle = createAsyncThunk(
  "auth/loginWithGoogle",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/auth/google",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Google login failed"
      );
    }
  }
);

// ============================================================
// GITHUB
// ============================================================

export const getGithubAuthUrl = createAsyncThunk(
  "auth/getGithubAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get(
        "/auth/github/redirect"
      );

      return response.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get GitHub auth URL"
      );
    }
  }
);

export const loginWithGithub = createAsyncThunk(
  "auth/loginWithGithub",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post(
        "/auth/github",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return response.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "GitHub Login Failed"
      );
    }
  }
);

// ============================================================
// INSTAGRAM
// ============================================================

export const getInstagramAuthUrl = createAsyncThunk(
  "auth/getInstagramAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/auth/instagram/redirect"
      );

      return res.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get Instagram auth URL"
      );
    }
  }
);

export const loginWithInstagram = createAsyncThunk(
  "auth/loginWithInstagram",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/auth/instagram",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Instagram login failed"
      );
    }
  }
);

// ============================================================
// SNAPCHAT
// ============================================================

export const getSnapchatAuthUrl = createAsyncThunk(
  "auth/getSnapchatAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/auth/snapchat/redirect"
      );

      return res.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get Snapchat auth URL"
      );
    }
  }
);

export const loginWithSnapchat = createAsyncThunk(
  "auth/loginWithSnapchat",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/auth/snapchat",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Snapchat login failed"
      );
    }
  }
);

// ============================================================
// FACEBOOK
// ============================================================

export const getFacebookAuthUrl = createAsyncThunk(
  "auth/getFacebookAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/auth/facebook/redirect"
      );

      return res.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get Facebook auth URL"
      );
    }
  }
);

export const loginWithFacebook = createAsyncThunk(
  "auth/loginWithFacebook",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/auth/facebook",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Facebook Login Failed"
      );
    }
  }
);

// ============================================================
// DISCORD
// ============================================================

export const getDiscordAuthUrl = createAsyncThunk(
  "auth/getDiscordAuthUrl",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosClient.get(
        "/auth/discord/redirect"
      );

      return res.data.url;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Failed to get Discord auth URL"
      );
    }
  }
);

export const loginWithDiscord = createAsyncThunk(
  "auth/loginWithDiscord",
  async ({ code, state }, { rejectWithValue }) => {
    try {
      const res = await axiosClient.post(
        "/auth/discord",
        {
          code,
          state,
        }
      );

      localStorage.setItem("hadSession", "true");

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data ||
          "Discord login failed"
      );
    }
  }
);