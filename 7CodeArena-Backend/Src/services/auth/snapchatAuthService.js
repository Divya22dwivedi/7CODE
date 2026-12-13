const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.snapchatAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  // 1. Store the state in a cookie for validation
  res.cookie("snapchat_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000 // 10 minutes
  });

  // 2. Store the verifier for the token exchange
  res.cookie("snapchat_code_verifier", codeVerifier, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  // Ensure params is created correctly
const params = new URLSearchParams({
    client_id: process.env.SNAPCHAT_CLIENT_ID,
    redirect_uri: process.env.SNAPCHAT_REDIRECT_URI,
    response_type: "code",
    scope: "https://auth.snapchat.com/oauth2/api/user.display_name https://auth.snapchat.com/oauth2/api/user.external_id",
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
    state: state // Ensure this is explicitly defined
});

// Construct the URL properly
const snapchatURL = `https://accounts.snapchat.com/accounts/oauth2/auth?${params.toString()}`;
console.log("Full Auth URL:", snapchatURL); // Inspect this URL in your terminal

  res.json({ url: snapchatURL });
};

exports.snapchatLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.snapchat_oauth_state;
    const codeVerifier = req.cookies.snapchat_code_verifier;

    if (!storedState || state !== storedState) {
  return res.status(403).json({ error: "Invalid OAuth state" });
}


    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for token
    // Exchange code for token
    const tokenRes = await axios.post(
      "https://accounts.snapchat.com/accounts/oauth2/token",
      new URLSearchParams({
        grant_type: "authorization_code",
        code,
        client_id: process.env.SNAPCHAT_CLIENT_ID,
        client_secret: process.env.SNAPCHAT_CLIENT_SECRET,
        redirect_uri: process.env.SNAPCHAT_REDIRECT_URI,
        code_verifier: codeVerifier
      })
    );

const { access_token } = tokenRes.data;

    if (!access_token) {
      return res.status(401).json({ error: "Snapchat token exchange failed" });
    }


    // Fetch Snapchat profile
   const profileRes = await axios.post(
  "https://kit.snapchat.com/v1/me",
  {
    query: "{me{displayName externalId}}"
  },
  {
    headers: {
      "Authorization": `Bearer ${access_token}`,
      "Content-Type": "application/json"
    }
  }
);



    const profile = profileRes.data.data.me;

    const snapchatId = profile.externalId;
    const username = profile.displayName || "snapuser";

    const email = `${snapchatId}@snapchat.local`;

    let user = await User.findOne({ snapchatId });

    if (!user) {
      user = new User({
        username: username + Math.floor(Math.random() * 1000),
        emailId: email,
        snapchatId,
        avatar: {
          public_id: `snapchat_${snapchatId}`,
          url: ""
        },
        role: "user"
      });
    }

    const sessionCode = crypto.randomBytes(4).toString("hex").toUpperCase();

    user.currentSession = sessionCode;

    await user.save();

    res.clearCookie("snapchat_oauth_state");
    res.clearCookie("snapchat_code_verifier");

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
      message: "Snapchat Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Snapchat Login Error:", err);

    res.status(500).json({
      error: "Internal Server Error during Snapchat login"
    });
  }
};
