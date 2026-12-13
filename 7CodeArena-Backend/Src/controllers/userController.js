const userSessionService = require("../services/user/userSessionService");
const userStatsService = require("../services/user/userStatsService");
const userProfileService = require("../services/user/userProfileService");
const userAuthService = require("../services/user/userAuthService");
const userEmailService = require("../services/user/userEmailService");
const userAdminService = require("../services/user/userAdminService");
 
module.exports = {
  createSession: userSessionService.createSession,
  logout: userSessionService.logout,

  getExploreStats: userStatsService.getExploreStats,
  watchAdReward: userStatsService.watchAdReward,
  claimHourlyBonus: userStatsService.claimHourlyBonus,
  getUserStats: userStatsService.getUserStats,

  updateAvatar: userProfileService.updateAvatar,
  deleteAvatar: userProfileService.deleteAvatar,
  updateProfile: userProfileService.updateProfile,
  deleteProfile: userProfileService.deleteProfile,

  googleLogin: userAuthService.googleLogin,
  signup: userAuthService.signup,
  checkUsername: userAuthService.checkUsername,
  checkEmail: userAuthService.checkEmail,
  login: userAuthService.login,

  sendEmailVerification: userEmailService.sendEmailVerification,
  verifyEmail: userEmailService.verifyEmail,
  forgotPassword: userEmailService.forgotPassword,
  resetPassword: userEmailService.resetPassword,

  adminRegister: userAdminService.adminRegister,
  updateUserRole: userAdminService.updateUserRole,
  adminDeleteUser: userAdminService.adminDeleteUser,
};
