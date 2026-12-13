const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.facebookAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("fb_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  const params = new URLSearchParams({
    client_id: process.env.FACEBOOK_CLIENT_ID,
    redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
    state,
    scope: "email,public_profile",
    response_type: "code"
  });

  const facebookURL = `https://www.facebook.com/v16.0/dialog/oauth?${params.toString()}`;

  res.json({ url: facebookURL });
};


exports.facebookLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.fb_oauth_state;

    if (!storedState || state !== storedState) {
      console.warn("OAuth state mismatch");
    }

    res.clearCookie("fb_oauth_state");

    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for access token
    const tokenRes = await axios.get(
      "https://graph.facebook.com/v16.0/oauth/access_token",
      {
        params: {
          client_id: process.env.FACEBOOK_CLIENT_ID,
          client_secret: process.env.FACEBOOK_CLIENT_SECRET,
          redirect_uri: process.env.FACEBOOK_REDIRECT_URI,
          code
        }
      }
    );

    const accessToken = tokenRes.data.access_token;

    if (!accessToken) {
      return res.status(401).json({ error: "Facebook token exchange failed" });
    }

    // Fetch Facebook profile
    const profileRes = await axios.get(
      "https://graph.facebook.com/me",
      {
        params: {
          fields: "id,name,email,picture",
          access_token: accessToken
        }
      }
    );

    const profile = profileRes.data;

    const email = profile.email?.toLowerCase();

    if (!email) {
      return res.status(400).json({ error: "Facebook account must have an email" });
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
        facebookId: profile.id,
        avatar: {
          public_id: `facebook_${profile.id}`,
          url: profile.picture.data.url
        },
        role: "user"
      });

    } else if (!user.facebookId) {
      user.facebookId = profile.id;
    }

    // Create game session
    const sessionCode = crypto.randomBytes(4).toString("hex").toUpperCase();
    user.currentSession = sessionCode;

    await user.save();

    // JWT token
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
      message: "Facebook Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Facebook login error:", err);

    res.status(500).json({
      error: "Internal Server Error during Facebook login"
    });
  }
};
