const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.googleAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("google_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
    state
  });

  const googleURL = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;

  res.json({ url: googleURL });
};

exports.googleLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.google_oauth_state;

    if (!storedState || state !== storedState) {
      console.warn("OAuth state mismatch");
    }

    res.clearCookie("google_oauth_state");

    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for access token
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        grant_type: "authorization_code"
      }
    );

    const accessToken = tokenRes.data.access_token;

    if (!accessToken) {
      return res.status(401).json({ error: "Google token exchange failed" });
    }

    // Fetch Google profile
    const profileRes = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const profile = profileRes.data;

    const email = profile.email?.toLowerCase();

    if (!email) {
      return res.status(400).json({
        error: "Google account must have an email"
      });
    }

    // Find or create user
    let user = await User.findOne({ emailId: email });

    if (!user) {
      const username =
        profile.name.replace(/\s+/g, "") +
        Math.floor(Math.random() * 1000);

      user = new User({
        username,
        emailId: email,
        googleId: profile.id,
        avatar: {
          public_id: `google_${profile.id}`,
          url: profile.picture
        },
        role: "user"
      });

    } else if (!user.googleId) {
      user.googleId = profile.id;
    }

    // Create game session
    const sessionCode = crypto.randomBytes(4)
      .toString("hex")
      .toUpperCase();

    user.currentSession = sessionCode;

    await user.save();

    // Create JWT
    const token = jwt.sign(
      {
        id: user._id,
        emailId: user.emailId,
        role: user.role
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "10h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 10 * 60 * 60 * 1000
    });

    return res.status(200).json({
      message: "Google Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Google Login Error:", err);

    res.status(500).json({
      error: "Internal Server Error during Google login"
    });
  }
};
