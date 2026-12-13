// backend/controllers/authController.js
require("dotenv").config();

const {
  googleAuthRedirect,
  googleLogin
} = require("../services/auth/googleAuthService");

const {
  githubAuthRedirect,
  githubLogin
} = require("../services/auth/githubAuthService");

const {
  instagramAuthRedirect,
  instagramLogin
} = require("../services/auth/instagramAuthService");

const {
  snapchatAuthRedirect,
  snapchatLogin
} = require("../services/auth/snapchatAuthService");

const {
  facebookAuthRedirect,
  facebookLogin
} = require("../services/auth/facebookAuthService");

const {
  discordAuthRedirect,
  discordLogin
} = require("../services/auth/discordAuthService");


exports.googleAuthRedirect = googleAuthRedirect;
exports.googleLogin = googleLogin;

exports.githubAuthRedirect = githubAuthRedirect;
exports.githubLogin = githubLogin;

exports.instagramAuthRedirect = instagramAuthRedirect;
exports.instagramLogin = instagramLogin;

exports.snapchatAuthRedirect = snapchatAuthRedirect;
exports.snapchatLogin = snapchatLogin;

exports.facebookAuthRedirect = facebookAuthRedirect;
exports.facebookLogin = facebookLogin;

exports.discordAuthRedirect = discordAuthRedirect;
exports.discordLogin = discordLogin;
