const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.githubAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("github_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_REDIRECT_URI,
    scope: "user:email",
    state
  });

  const githubURL = `https://github.com/login/oauth/authorize?${params.toString()}`;

  res.json({ url: githubURL });
};


exports.githubLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.github_oauth_state;

    if (!storedState || state !== storedState) {
      console.warn("OAuth state mismatch");
    }

    res.clearCookie("github_oauth_state");

    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for access token
    const tokenResponse = await axios.post(
      "https://github.com/login/oauth/access_token",
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_REDIRECT_URI
      },
      {
        headers: { Accept: "application/json" }
      }
    );

    const accessToken = tokenResponse.data.access_token;

    if (!accessToken) {
      return res.status(401).json({ error: "GitHub token exchange failed" });
    }

    // Fetch GitHub user profile
    const [userResponse, emailResponse] = await Promise.all([
      axios.get("https://api.github.com/user", {
        headers: { Authorization: `Bearer ${accessToken}` }
      }),
      axios.get("https://api.github.com/user/emails", {
        headers: { Authorization: `Bearer ${accessToken}` }
      })
    ]);

    const primaryEmailObj = emailResponse.data.find(
      (e) => e.primary && e.verified
    );

    if (!primaryEmailObj) {
      return res.status(400).json({
        error: "GitHub account must have a verified primary email"
      });
    }

    const email = primaryEmailObj.email.toLowerCase();
    const githubId = userResponse.data.id.toString();

    // Find or create user
    let user = await User.findOne({ emailId: email });

    if (!user) {
      const username =
        (userResponse.data.login || "githubuser") +
        Math.floor(Math.random() * 1000);

      user = new User({
        username,
        emailId: email,
        githubId,
        avatar: {
          public_id: `github_${githubId}`,
          url: userResponse.data.avatar_url
        },
        role: "user"
      });

    } else if (!user.githubId) {
      user.githubId = githubId;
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
      message: "GitHub Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("GitHub Login Error:", err);

    res.status(500).json({
      error: "Internal Server Error during GitHub login"
    });
  }
};
