import { createSlice } from "@reduxjs/toolkit";

import {
  registerUser,
  loginUser,
  checkUsernameAvailability,
  checkEmailAvailability,
  checkAuth,
  logoutUser,
} from "./auth/authThunks";

import {
  forgotPassword,
  resetPassword,
  checkPasswordBreach,
} from "./auth/passwordThunks";

import {
  getGoogleAuthUrl,
  loginWithGoogle,
  getGithubAuthUrl,
  loginWithGithub,
  getInstagramAuthUrl,
  loginWithInstagram,
  getSnapchatAuthUrl,
  loginWithSnapchat,
  getFacebookAuthUrl,
  loginWithFacebook,
  getDiscordAuthUrl,
  loginWithDiscord,
} from "./auth/oauthThunks";

import {
  updateProfile,
  updateAvatar,
  deleteAvatar,
  fetchOtherUserProfile,
  fetchUserStats,
} from "./auth/profileThunks";

import {
  fetchCourses,
  fetchCourseReviews,
  addReview,
  fetchCoursesAdmin,
  createCourse,
  updateCourse,
  deleteCourse,
} from "./auth/courseThunks";

import {
  createGameSession,
} from "./auth/gameThunks";

// ============================================================
// RE-EXPORT THUNKS
// ============================================================
//
// This is important.
// Existing files can continue:
//
// import { loginUser } from "./authSlice";
//
// No component import needs to change.
//

export {
  registerUser,
  loginUser,
  checkUsernameAvailability,
  checkEmailAvailability,
  checkAuth,
  logoutUser,

  forgotPassword,
  resetPassword,
  checkPasswordBreach,

  getGoogleAuthUrl,
  loginWithGoogle,
  getGithubAuthUrl,
  loginWithGithub,
  getInstagramAuthUrl,
  loginWithInstagram,
  getSnapchatAuthUrl,
  loginWithSnapchat,
  getFacebookAuthUrl,
  loginWithFacebook,
  getDiscordAuthUrl,
  loginWithDiscord,

  updateProfile,
  updateAvatar,
  deleteAvatar,
  fetchOtherUserProfile,
  fetchUserStats,

  fetchCourses,
  fetchCourseReviews,
  addReview,
  fetchCoursesAdmin,
  createCourse,
  updateCourse,
  deleteCourse,

  createGameSession,
};

// ============================================================
// INITIAL STATE
// ============================================================

const initialState = {
  user: null,

  selectedUser: null,

  usernameStatus: "idle",
  emailStatus: "idle",
  availabilityError: null,

  passwordBreachStatus: "idle",
  passwordBreached: false,

  sessionStatus: "idle",
  sessionCode: null,
  sessionError: null,

  statsStatus: "idle",
  stats: null,
  statsError: null,

  googleAuthUrl: null,
  githubAuthUrl: null,
  instagramAuthUrl: null,
  snapchatAuthUrl: null,
  facebookAuthUrl: null,
  discordAuthUrl: null,

  isAuthenticated: false,
  loading: false,
  error: null,

  courseStatus: "idle",
  adminCourseStatus: "idle",
  reviewStatus: "idle",
  createStatus: "idle",
  updateStatus: "idle",
  deleteStatus: "idle",

  courses: [],
reviews: {},
adminCourses: [],
};

// ============================================================
// SLICE
// ============================================================

const authSlice = createSlice({
  name: "auth",

  initialState,

  reducers: {
    // Ye synchronous action cross-tab logout ke liye banaya gaya hai
    clearAuthState: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.error = null;
      
      // Agar aap chahein toh baaki data (jaise session/stats) bhi reset kar sakte hain
      state.sessionCode = null;
      state.sessionError = null;
      state.stats = null;
      state.selectedUser = null;
    }
  },

  extraReducers: (builder) => {
    builder

      // ======================================================
      // REGISTER
      // ======================================================

      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = !!action.payload;
        state.user = action.payload;
      })

      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error =
          action.payload?.message ||
          "Something went wrong";

        state.isAuthenticated = false;
        state.user = null;
      })

      // ======================================================
      // COURSES
      // ======================================================

      .addCase(fetchCourses.pending, (state) => {
        state.courseStatus = "loading";
        state.error = null;
      })

      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.courseStatus = "loaded";
        state.courses = action.payload;
      })

      .addCase(fetchCourses.rejected, (state, action) => {
        state.courseStatus = "failed";
        state.error = action.payload;
      })

      // ======================================================
      // COURSE REVIEWS
      // ======================================================

      .addCase(
        fetchCourseReviews.pending,
        (state) => {
          state.reviewStatus = "loading";
        }
      )

      .addCase(
        fetchCourseReviews.fulfilled,
        (state, action) => {
          state.reviewStatus = "loaded";

          state.reviews[action.payload.courseId] =
            action.payload.reviews;
        }
      )

      .addCase(
        fetchCourseReviews.rejected,
        (state, action) => {
          state.reviewStatus = "failed";
          state.error = action.payload;
        }
      )

      // ======================================================
      // ADD REVIEW
      // ======================================================

      .addCase(addReview.pending, (state) => {
        state.reviewStatus = "loading";
      })

      .addCase(addReview.fulfilled, (state, action) => {
        state.reviewStatus = "loaded";

        const {
          courseId,
          review,
        } = action.payload;

        if (!state.reviews[courseId]) {
          state.reviews[courseId] = [];
        }

        state.reviews[courseId].unshift(review);
      })

      .addCase(addReview.rejected, (state, action) => {
        state.reviewStatus = "failed";
        state.error = action.payload;
      })

      // ======================================================
      // ADMIN COURSES
      // ======================================================

      .addCase(
        fetchCoursesAdmin.pending,
        (state) => {
          state.adminCourseStatus = "loading";
        }
      )

      .addCase(
        fetchCoursesAdmin.fulfilled,
        (state, action) => {
          state.adminCourseStatus = "loaded";
          state.adminCourses = action.payload;
        }
      )

      .addCase(
        fetchCoursesAdmin.rejected,
        (state, action) => {
          state.adminCourseStatus = "failed";
          state.error = action.payload;
        }
      )

      // ======================================================
      // CREATE COURSE
      // ======================================================

      .addCase(createCourse.pending, (state) => {
        state.createStatus = "loading";
      })

      .addCase(
        createCourse.fulfilled,
        (state, action) => {
          state.createStatus = "loaded";
          state.adminCourses.unshift(
            action.payload
          );
        }
      )

      .addCase(
        createCourse.rejected,
        (state, action) => {
          state.createStatus = "failed";
          state.error = action.payload;
        }
      )

      // ======================================================
      // UPDATE COURSE
      // ======================================================

      .addCase(updateCourse.pending, (state) => {
        state.updateStatus = "loading";
      })

      .addCase(
        updateCourse.fulfilled,
        (state, action) => {
          state.updateStatus = "loaded";

          const index =
            state.adminCourses.findIndex(
              (c) =>
                c._id === action.payload._id
            );

          if (index !== -1) {
            state.adminCourses[index] =
              action.payload;
          }
        }
      )

      .addCase(
        updateCourse.rejected,
        (state, action) => {
          state.updateStatus = "failed";
          state.error = action.payload;
        }
      )

      // ======================================================
      // DELETE COURSE
      // ======================================================

      .addCase(deleteCourse.pending, (state) => {
        state.deleteStatus = "loading";
      })

      .addCase(
        deleteCourse.fulfilled,
        (state, action) => {
          state.deleteStatus = "loaded";

          state.adminCourses =
            state.adminCourses.filter(
              (c) =>
                c._id !== action.payload
            );
        }
      )

      .addCase(
        deleteCourse.rejected,
        (state, action) => {
          state.deleteStatus = "failed";
          state.error = action.payload;
        }
      )

      // ======================================================
      // USER STATS
      // ======================================================

      .addCase(
        fetchUserStats.pending,
        (state) => {
          state.statsStatus = "loading";
        }
      )

      .addCase(
        fetchUserStats.fulfilled,
        (state, action) => {
          state.statsStatus = "loaded";
          state.stats = action.payload;
        }
      )

      .addCase(
        fetchUserStats.rejected,
        (state, action) => {
          state.statsStatus = "failed";
          state.statsError = action.payload;
        }
      )

      // ======================================================
      // GAME SESSION
      // ======================================================

      .addCase(
        createGameSession.pending,
        (state) => {
          state.sessionStatus = "creating";
        }
      )

      .addCase(
        createGameSession.fulfilled,
        (state, action) => {
          state.sessionStatus = "created";
          state.sessionCode = action.payload;
        }
      )

      .addCase(
        createGameSession.rejected,
        (state, action) => {
          state.sessionStatus = "failed";
          state.sessionError = action.payload;
        }
      )

      // ======================================================
      // USERNAME
      // ======================================================

      .addCase(
        checkUsernameAvailability.pending,
        (state) => {
          state.usernameStatus = "checking";
        }
      )

      .addCase(
        checkUsernameAvailability.fulfilled,
        (state, action) => {
          state.usernameStatus =
            action.payload
              ? "available"
              : "taken";
        }
      )

      .addCase(
        checkUsernameAvailability.rejected,
        (state, action) => {
          state.usernameStatus = "idle";
          state.availabilityError =
            action.payload;
        }
      )

      // ======================================================
      // EMAIL
      // ======================================================

      .addCase(
        checkEmailAvailability.pending,
        (state) => {
          state.emailStatus = "checking";
        }
      )

      .addCase(
        checkEmailAvailability.fulfilled,
        (state, action) => {
          state.emailStatus =
            action.payload
              ? "available"
              : "taken";
        }
      )

      .addCase(
        checkEmailAvailability.rejected,
        (state, action) => {
          state.emailStatus = "idle";
          state.availabilityError =
            action.payload;
        }
      )

      // ======================================================
      // PASSWORD BREACH
      // ======================================================

      .addCase(
        checkPasswordBreach.pending,
        (state) => {
          state.passwordBreachStatus =
            "checking";
        }
      )

      .addCase(
        checkPasswordBreach.fulfilled,
        (state, action) => {
          state.passwordBreachStatus = "idle";
          state.passwordBreached =
            action.payload;
        }
      )

      .addCase(
        checkPasswordBreach.rejected,
        (state) => {
          state.passwordBreachStatus = "idle";
          state.passwordBreached = false;
        }
      )

      // ======================================================
      // UPDATE PROFILE
      // ======================================================

      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
      })

      .addCase(
        updateProfile.fulfilled,
        (state, action) => {
          state.loading = false;
          state.user = action.payload;
          state.error = null;
        }
      )

      .addCase(
        updateProfile.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )

      // ======================================================
      // UPDATE AVATAR
      // ======================================================

      .addCase(updateAvatar.pending, (state) => {
        state.loading = true;
      })

      .addCase(
        updateAvatar.fulfilled,
        (state, action) => {
          state.loading = false;
          state.user = action.payload;
        }
      )

      .addCase(
        updateAvatar.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )

      // ======================================================
      // DELETE AVATAR
      // ======================================================

      .addCase(deleteAvatar.pending, (state) => {
        state.loading = true;
      })

      .addCase(
        deleteAvatar.fulfilled,
        (state, action) => {
          state.loading = false;
          state.user = action.payload;
        }
      )

      .addCase(
        deleteAvatar.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )

      // ======================================================
      // OTHER USER PROFILE
      // ======================================================

      .addCase(
        fetchOtherUserProfile.pending,
        (state) => {
          state.loading = true;
          state.selectedUser = null;
        }
      )

      .addCase(
        fetchOtherUserProfile.fulfilled,
        (state, action) => {
          state.loading = false;
          state.selectedUser =
            action.payload;
        }
      )

      .addCase(
        fetchOtherUserProfile.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )

      // ======================================================
      // LOGIN
      // ======================================================

      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(
        loginUser.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated =
            !!action.payload;
          state.user = action.payload;
        }
      )

      .addCase(
        loginUser.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // GOOGLE URL
      // ======================================================

      .addCase(
        getGoogleAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getGoogleAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.googleAuthUrl =
            action.payload;
          state.error = null;
        }
      )

      .addCase(
        getGoogleAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.googleAuthUrl = null;
          state.error =
            action.payload ||
            "Failed to get Google auth URL";
        }
      )

      // ======================================================
      // GOOGLE LOGIN
      // ======================================================

      .addCase(
        loginWithGoogle.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithGoogle.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithGoogle.rejected,
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      )

      // ======================================================
      // GITHUB URL
      // ======================================================

      .addCase(
        getGithubAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getGithubAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.githubAuthUrl =
            action.payload;
          state.error = null;
        }
      )

      .addCase(
        getGithubAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.githubAuthUrl = null;
          state.error =
            action.payload ||
            "Failed to get GitHub auth URL";
        }
      )

      // ======================================================
      // GITHUB LOGIN
      // ======================================================

      .addCase(
        loginWithGithub.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithGithub.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithGithub.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "GitHub authentication failed";
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // INSTAGRAM URL
      // ======================================================

      .addCase(
        getInstagramAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getInstagramAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.instagramAuthUrl =
            action.payload;
          state.error = null;
        }
      )

      .addCase(
        getInstagramAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.instagramAuthUrl = null;
          state.error =
            action.payload ||
            "Failed to get Instagram auth URL";
        }
      )

      // ======================================================
      // INSTAGRAM LOGIN
      // ======================================================

      .addCase(
        loginWithInstagram.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithInstagram.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithInstagram.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Instagram authentication failed";
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // SNAPCHAT URL
      // ======================================================

      .addCase(
        getSnapchatAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getSnapchatAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.snapchatAuthUrl =
            action.payload;
          state.error = null;
        }
      )

      .addCase(
        getSnapchatAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.snapchatAuthUrl = null;
          state.error =
            action.payload ||
            "Failed to get Snapchat auth URL";
        }
      )

      // ======================================================
      // SNAPCHAT LOGIN
      // ======================================================

      .addCase(
        loginWithSnapchat.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithSnapchat.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithSnapchat.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Snapchat authentication failed";
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // FACEBOOK URL
      // ======================================================

      .addCase(
        getFacebookAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getFacebookAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.facebookAuthUrl =
            action.payload;
        }
      )

      .addCase(
        getFacebookAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Facebook redirect failed";
        }
      )

      // ======================================================
      // FACEBOOK LOGIN
      // ======================================================

      .addCase(
        loginWithFacebook.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithFacebook.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithFacebook.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Facebook authentication failed";
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // DISCORD URL
      // ======================================================

      .addCase(
        getDiscordAuthUrl.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        getDiscordAuthUrl.fulfilled,
        (state, action) => {
          state.loading = false;
          state.discordAuthUrl =
            action.payload;
          state.error = null;
        }
      )

      .addCase(
        getDiscordAuthUrl.rejected,
        (state, action) => {
          state.loading = false;
          state.discordAuthUrl = null;
          state.error =
            action.payload ||
            "Failed to get Discord auth URL";
        }
      )

      // ======================================================
      // DISCORD LOGIN
      // ======================================================

      .addCase(
        loginWithDiscord.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        loginWithDiscord.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated = true;
          state.user =
            action.payload.user;
          state.error = null;
        }
      )

      .addCase(
        loginWithDiscord.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload ||
            "Discord authentication failed";
          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // FORGOT PASSWORD
      // ======================================================

      .addCase(
        forgotPassword.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        forgotPassword.fulfilled,
        (state) => {
          state.loading = false;
          state.error = null;
        }
      )

      .addCase(
        forgotPassword.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload?.message ||
            "Failed to send reset email";
        }
      )

      // ======================================================
      // RESET PASSWORD
      // ======================================================

      .addCase(
        resetPassword.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        resetPassword.fulfilled,
        (state) => {
          state.loading = false;
          state.error = null;
        }
      )

      .addCase(
        resetPassword.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload?.message ||
            "Failed to reset password";
        }
      )

      // ======================================================
      // CHECK AUTH
      // ======================================================

      .addCase(
        checkAuth.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        checkAuth.fulfilled,
        (state, action) => {
          state.loading = false;
          state.isAuthenticated =
            !!action.payload;
          state.user = action.payload;
        }
      )

      .addCase(
        checkAuth.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload?.message ||
            "Something went wrong";

          state.isAuthenticated = false;
          state.user = null;
        }
      )

      // ======================================================
      // LOGOUT
      // ======================================================

      .addCase(
        logoutUser.pending,
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )

      .addCase(
        logoutUser.fulfilled,
        (state) => {
          state.loading = false;
          state.user = null;
          state.isAuthenticated = false;
          state.error = null;
        }
      )

      .addCase(
        logoutUser.rejected,
        (state, action) => {
          state.loading = false;
          state.error =
            action.payload?.message ||
            "Something went wrong";

          state.isAuthenticated = false;
          state.user = null;
        }
      );
  },
});

export const { clearAuthState } = authSlice.actions;

export default authSlice.reducer;