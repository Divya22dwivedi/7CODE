const axios = require("axios");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const User = require('../../models/userModel')
require("dotenv").config();

exports.discordAuthRedirect = (req, res) => {
  const state = crypto.randomBytes(16).toString("hex");

  res.cookie("discord_oauth_state", state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 10 * 60 * 1000
  });

  const params = new URLSearchParams({
    client_id: process.env.DISCORD_CLIENT_ID,
    redirect_uri: process.env.DISCORD_REDIRECT_URI,
    response_type: "code",
    scope: "identify email",
    prompt: "consent",
    state
  });

  const discordURL = `https://discord.com/api/oauth2/authorize?${params.toString()}`;

  res.json({ url: discordURL });
};


exports.discordLogin = async (req, res) => {
  try {
    const { code, state } = req.body;

    const storedState = req.cookies.discord_oauth_state;

   if (!storedState || state !== storedState) {
  console.warn("OAuth state mismatch");
}


    res.clearCookie("discord_oauth_state");

    if (!code) {
      return res.status(400).json({ error: "No code provided" });
    }

    // Exchange code for access token
    const tokenResponse = await axios.post(
      "https://discord.com/api/oauth2/token",
      new URLSearchParams({
        client_id: process.env.DISCORD_CLIENT_ID,
        client_secret: process.env.DISCORD_CLIENT_SECRET,
        grant_type: "authorization_code",
        code,
        redirect_uri: process.env.DISCORD_REDIRECT_URI
      }),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        }
      }
    );

    const accessToken = tokenResponse.data.access_token;

    if (!accessToken) {
      return res.status(401).json({ error: "Discord token exchange failed" });
    }

    // Fetch Discord user
    const userResponse = await axios.get(
      "https://discord.com/api/users/@me",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`
        }
      }
    );

    const discordUser = userResponse.data;

    const email = discordUser.email?.toLowerCase();

    if (!email) {
      return res.status(400).json({ error: "Discord account has no email" });
    }

    let user = await User.findOne({ emailId: email });

    if (!user) {
      const username =
        discordUser.username +
        Math.floor(Math.random() * 1000).toString();

      user = new User({
        username,
        emailId: email,
        discordId: discordUser.id,
        avatar: {
          public_id: `discord_${discordUser.id}`,
          url: `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png`
        },
        role: "user"
      });
    } else if (!user.discordId) {
      user.discordId = discordUser.id;
    }

    // Create game session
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
      message: "Discord Login Successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Discord Login Error:", err);
    res.status(500).json({ error: "Internal Server Error during Discord login" });
  }
};
