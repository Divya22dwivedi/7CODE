const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.instagramAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("instagram_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  const params = new URLSearchParams({
    client_id: process.env.INSTAGRAM_CLIENT_ID,
    redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
    response_type: "code",
    scope: "user_profile,user_media",
    state
  });

  const instagramURL = `https://api.instagram.com/oauth/authorize?${params.toString()}`;

  res.json({ url: instagramURL });
};

exports.instagramLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.instagram_oauth_state;

    if (!storedState || state !== storedState) {
      console.warn("OAuth state mismatch");
    }

    res.clearCookie("instagram_oauth_state");

    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for access token
    const tokenRes = await axios.post(
      "https://api.instagram.com/oauth/access_token",
      new URLSearchParams({
        client_id: process.env.INSTAGRAM_CLIENT_ID,
        client_secret: process.env.INSTAGRAM_CLIENT_SECRET,
        grant_type: "authorization_code",
        redirect_uri: process.env.INSTAGRAM_REDIRECT_URI,
        code
      }),
      {
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      }
    );

    const accessToken = tokenRes.data.access_token;
    const userId = tokenRes.data.user_id;

    if (!accessToken) {
      return res.status(401).json({ error: "Instagram token exchange failed" });
    }

    // Fetch user profile
    const profileRes = await axios.get(
      `https://graph.instagram.com/${userId}`,
      {
        params: {
          fields: "id,username,account_type",
          access_token: accessToken
        }
      }
    );

    const profile = profileRes.data;

    const email = `${profile.username}@instagram.local`;

    let user = await User.findOne({ instagramId: profile.id });

    if (!user) {
      const username =
        profile.username + Math.floor(Math.random() * 1000);

      user = new User({
        username,
        emailId: email,
        instagramId: profile.id,
        avatar: {
          public_id: `instagram_${profile.id}`,
          url: ""
        },
        role: "user"
      });
    }

    const sessionCode = crypto.randomBytes(4).toString("hex").toUpperCase();

    user.currentSession = sessionCode;

    await user.save();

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
      maxAge: 36000000
    });

    return res.status(200).json({
      message: "Instagram Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Instagram Login Error:", err);

    res.status(500).json({
      error: "Internal Server Error during Instagram login"
    });
  }
};
