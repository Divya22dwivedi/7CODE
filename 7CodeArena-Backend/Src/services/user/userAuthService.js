const User = require("../../models/userModel");
const validate = require("../../utils/validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redisClient = require("../../config/redis");
const crypto = require("crypto");
const checkPasswordBreach = require("../../utils/hibpCheck");
const { logSignup, logLogin, logLogout, logGoogleAuth } = require("../../utils/auditLogger");
const { securityAlert } = require("../../utils/securityAlert");
const verifyTurnstileToken = require("../../utils/verifyTurnstile");
const { OAuth2Client } = require("google-auth-library");
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/* =========================
   GOOGLE LOGIN CONTROLLER
========================= */
const googleLogin = async (req, res) => {
  try {
    const { idToken } = req.body;

    /* =========================
       1️⃣ VALIDATE TOKEN INPUT
    ========================== */
    if (!idToken) {
      await logGoogleAuth({
        req,
        action: "GOOGLE_LOGIN_FAILED",
        success: false,
        reason: "ID_TOKEN_MISSING",
      });

      return res.status(400).json({ error: "Google ID token missing" });
    }

    /* =========================
       2️⃣ VERIFY GOOGLE TOKEN
    ========================== */
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, email_verified, picture, iss } = payload;

    /* =========================
       3️⃣ STRICT ISSUER CHECK
    ========================== */
    const validIssuers = [
      "accounts.google.com",
      "https://accounts.google.com",
    ];

    if (!validIssuers.includes(iss)) {
      await logGoogleAuth({
        req,
        action: "GOOGLE_LOGIN_FAILED",
        success: false,
        reason: "INVALID_ISSUER",
      });

      await securityAlert(`🚨 INVALID GOOGLE TOKEN ISSUER\nIP: ${req.ip}`);

      return res.status(401).json({ error: "Invalid token issuer" });
    }

    /* =========================
       4️⃣ EMAIL VERIFIED CHECK
    ========================== */
    if (!email_verified) {
      await logGoogleAuth({
        req,
        action: "GOOGLE_LOGIN_FAILED",
        emailId: email,
        success: false,
        reason: "EMAIL_NOT_VERIFIED",
      });

      return res.status(400).json({ error: "Google email not verified" });
    }

    const emailLower = email.toLowerCase();

    /* =========================
       5️⃣ FIND USER
    ========================== */
    let user = await User.findOne({ emailId: emailLower });

    /* =========================
       EXISTING USER FLOW
    ========================== */
    if (user) {

      if (user.googleId && user.googleId !== googleId) {

        await logGoogleAuth({
          req,
          user: user._id,
          action: "GOOGLE_LOGIN_MISMATCH",
          emailId: emailLower,
          username: user.username,
          success: false,
          reason: "GOOGLE_ID_MISMATCH",
        });

        securityAlert({
  message: `GOOGLE LOGIN MISMATCH
User: ${user.username}
IP: ${req.ip}
User-Agent: ${req.headers["user-agent"]}`,
  key: `google-mismatch:${req.ip}`,
  severity: "CRITICAL",
});

        return res.status(403).json({
          error: "Google account mismatch",
        });
      }

      // Link Google if first time
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();

        await logGoogleAuth({
          req,
          user: user._id,
          action: "GOOGLE_LINKED",
          emailId: emailLower,
          username: user.username,
          success: true,
        });
      }

      await logGoogleAuth({
        req,
        user: user._id,
        action: "GOOGLE_LOGIN_SUCCESS",
        emailId: emailLower,
        username: user.username,
        success: true,
      });

    } else {

      /* =========================
         6️⃣ CREATE NEW USER
      ========================== */

      const baseUsername = emailLower.split("@")[0].substring(0, 15);
      const uniqueSuffix = Math.floor(Math.random() * 10000);

      user = await User.create({
        username: `${baseUsername}${uniqueSuffix}`,
        emailId: emailLower,
        googleId,
        emailVerified: true,
        avatar: {
          public_id: `google_${googleId}`,
          url: picture,
        },
      });

      await logGoogleAuth({
        req,
        user: user._id,
        action: "GOOGLE_REGISTER",
        emailId: emailLower,
        username: user.username,
        success: true,
      });
    }

    /* =========================
       7️⃣ ISSUE JWT
    ========================== */
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "48h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 48 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      message: "Google authentication successful",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        role: user.role,
      },
    });

  } catch (err) {

    await logGoogleAuth({
      req,
      action: "GOOGLE_LOGIN_FAILED",
      success: false,
      reason: "TOKEN_VERIFICATION_FAILED",
      metadata: { error: err.message },
    });

    console.error("Google OAuth Error:", err.message);

    return res.status(401).json({
      error: "Authentication failed",
    });
  }
};


const signup = async (req, res) => {
  try {
const { username, emailId, password, state, turnstileToken, avatar } = req.body;

    validate(req.body);

    const normalizedUsername = username?.toLowerCase();
    const normalizedEmail = emailId?.toLowerCase();

    const defaultAvatarUrl = avatar || "/avatars/boy-01.png";

    /* =========================
       1️⃣ HARD DUPLICATE CHECK
    ========================== */
    const [usernameExists, emailExists] = await Promise.all([
      User.exists({ username: normalizedUsername }),
      User.exists({ emailId: normalizedEmail }),
    ]);

    if (usernameExists) {
      await logSignup({
        req,
        success: false,
        username: normalizedUsername,
        emailId: normalizedEmail,
        reason: "USERNAME_TAKEN",
      });

      return res.status(409).json({
        field: "username",
        message: "Username is already taken",
      });
    }

    if (emailExists) {
      await logSignup({
        req,
        success: false,
        username: normalizedUsername,
        emailId: normalizedEmail,
        reason: "EMAIL_ALREADY_REGISTERED",
      });

      return res.status(409).json({
        field: "emailId",
        message: "Email is already registered",
      });
    }

    /* =========================
       2️⃣ BREACHED PASSWORD CHECK
    ========================== */
    const isBreached = await checkPasswordBreach(password);

    if (isBreached) {

      await logSignup({
        req,
        success: false,
        username: normalizedUsername,
        emailId: normalizedEmail,
        reason: "PASSWORD_BREACHED",
      });

      // 🚨 Slack Alert (REAL SECURITY ISSUE)
      securityAlert({
  message: `BREACHED PASSWORD ATTEMPT
Email: ${normalizedEmail}
IP: ${req.ip}`,
  key: `breach:${req.ip}`,
  severity: "CRITICAL",
});

      return res.status(400).json({
    field: "password",
    message: "This password has appeared in known data breaches. Please choose a safer password."
  });
    }

    /* =========================
       3️⃣ TURNSTILE CHECK
    ========================== */
    const turnstileValid = await verifyTurnstileToken(turnstileToken, req.ip);

    if (!turnstileValid) {
      await logSignup({
        req,
        success: false,
        username: normalizedUsername,
        emailId: normalizedEmail,
        reason: "TURNSTILE_FAILED",
      });

      return res.status(400).json({
        field: "turnstileToken",
        message: "Security verification failed. Please try again.",
      });
    }

    /* =========================
       4️⃣ PASSWORD HASH
    ========================== */

      const hashedPassword = await bcrypt.hash(password, 10);

      const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
  "Andaman and Nicobar Islands",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
];

if (!state || !indianStates.includes(state.trim())) {
  return res.status(400).json({
    field: "state",
    message: "Please select a valid Indian state",
  });
}

   

    /* =========================
       5️⃣ CREATE USER
    ========================== */
    const user = await User.create({
      username: normalizedUsername,
      emailId: normalizedEmail,
      password: hashedPassword,
      state: state?.trim(),
      avatar: {
        public_id: "local_default",
        url: defaultAvatarUrl,
      },
    });

    // Generate a new session code (or reuse existing one)
     // -----------------------------
    // 5️⃣ Create game session
    // -----------------------------
    const sessionCode = crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase();

    user.currentSession = sessionCode;

    await user.save();

    /* =========================
       6️⃣ ISSUE JWT
    ========================== */
    const token = jwt.sign(
      { id: user._id, emailId: user.emailId, role: user.role },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "48h" }
    );

    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      maxAge: 48 * 60 * 60 * 1000,
    });

    await redisClient.del(`username:available:${normalizedUsername}`);
    await redisClient.del(`email:available:${normalizedEmail}`);

    await logSignup({
      req,
      success: true,
      username: user.username,
      emailId: user.emailId,
    });


    return res.status(201).json({
      message: "User Registered Successfully",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        state: user.state,
        avatar: user.avatar,
        role: user.role,
        currentSession: sessionCode
      }
    });

  } catch (err) {

    /* =========================
       DUPLICATE KEY RACE
    ========================== */
    if (err.code === 11000) {

      await securityAlert(
        `🚨 DUPLICATE KEY RACE CONDITION
IP: ${req.ip}
Data: ${JSON.stringify(err.keyValue)}`
      );

      const field = Object.keys(err.keyValue)[0];

      return res.status(409).json({
        field,
        message: `${field} already exists`,
      });
    }

    /* =========================
       UNEXPECTED ERROR
    ========================== */
    await securityAlert(
      `🚨 SIGNUP SERVER ERROR
IP: ${req.ip}
Error: ${err.message}`
    );

    console.error("Signup Error:", err.message);

    return res.status(400).json({
      error: "Registration failed",
    });
  }
};

const checkUsername = async (req, res) => {
  try {
    const username = req.query.username?.toLowerCase().trim();

    if (!username || username.length < 4) {
      return res.status(400).json({ available: false });
    }

    /* =========================
       CACHE HIT FROM MIDDLEWARE
    ========================= */
    if (req.usernameCache !== undefined) {
      return res.json({
        available: req.usernameCache === "true",
        source: "cache",
      });
    }

    /* =========================
       DATABASE CHECK
    ========================= */
    const exists = await User.exists({ username });

    const available = !exists;

    /* =========================
       CACHE RESULT
    ========================= */
    const redisKey = `username:available:${username}`;
    await redisClient.setEx(redisKey, 60, String(available));

    return res.json({
      available,
      source: "db",
    });

  } catch (err) {
    console.error("Username check error:", err);
    res.status(500).json({ available: false });
  }
};

const checkEmail = async (req, res) => {
  try {
    const emailId = req.query.emailId?.toLowerCase().trim();

    if (!emailId) {
      return res.status(400).json({ available: false });
    }

    const redisKey = `email:available:${emailId}`;

    /* =========================
       1️⃣ CACHE HIT FROM MIDDLEWARE
    ========================= */
    if (req.emailCache !== undefined) {
      return res.status(200).json({
        available: req.emailCache === "true",
        source: "cache",
      });
    }

    /* =========================
       2️⃣ DATABASE CHECK
    ========================= */
    const exists = await User.exists({ emailId });

    const available = !exists;

    /* =========================
       3️⃣ CACHE RESULT
    ========================= */
    await redisClient.setEx(redisKey, 60, String(available));

    return res.status(200).json({
      available,
      source: "db",
    });

  } catch (err) {
    console.error("Email check error:", err);
    return res.status(500).json({
      available: false,
      error: "Server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { userNameOrEmail, password, turnstileToken } = req.body;

    // 1️⃣ Basic validation
    if (!userNameOrEmail || !password) {
      return res.status(400).json({
        code: "MISSING_FIELDS",
        error: "Please provide username/email and password"
      });
    }

    if (!turnstileToken) {
      return res.status(400).json({
        code: "TURNSTILE_MISSING",
        error: "Security verification missing"
      });
    }

    // 2️⃣ Verify Cloudflare Turnstile
    const turnstileValid = await verifyTurnstileToken(turnstileToken, req.ip);

    if (!turnstileValid) {
      return res.status(403).json({
        code: "TURNSTILE_FAILED",
        error: "Security verification failed. Please try again.",
        message: "Security verification failed. Please try again."
      });
    }

    // 3️⃣ Normalize input
    const identifier = userNameOrEmail.trim().toLowerCase();

    // 4️⃣ Find user
    const user = await User.findOne({
      $or: [
        { emailId: identifier },
        { username: identifier }
      ]
    }).select("+password");

    // 5️⃣ Generic error to prevent user enumeration
    if (!user) {
      return res.status(401).json({
        code: "INVALID_CREDENTIALS",
        error: "The username and/or password you specified are not correct.",
        message: "The username and/or password you specified are not correct."
      });
    }

    if (!user.password) {
      return res.status(401).json({
        code: "INVALID_CREDENTIALS",
        error: "This account uses social login. Please sign in with your linked provider.",
        message: "This account uses social login. Please sign in with your linked provider."
      });
    }

    // 6️⃣ Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        code: "INVALID_CREDENTIALS",
        error: "The username and/or password you specified are not correct.",
        message: "The username and/or password you specified are not correct."
      });
    }

    // 7️⃣ Generate session code
    const sessionCode = crypto
      .randomBytes(4)
      .toString("hex")
      .toUpperCase();

    await User.updateOne(
      { _id: user._id },
      { $set: { currentSession: sessionCode } }
    );

    // 8️⃣ Generate JWT
    const token = jwt.sign(
      {
        id: user._id,
        emailId: user.emailId,
        role: user.role
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "48h" }
    );

    // 9️⃣ Set secure cookie
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 48 * 60 * 60 * 1000, // 48 hours
    });

    // 🔟 Send response
    return res.status(200).json({
      message: "User logged in successfully",
      user: {
        _id: user._id,
        username: user.username,
        emailId: user.emailId,
        avatar: user.avatar,
        role: user.role,
        currentSession: sessionCode
      }
    });

  } catch (err) {
    console.error("Login Error:", err);

    return res.status(500).json({
      code: "SERVER_ERROR",
      error: "Internal server error"
    });
  }
};

module.exports = {
  googleLogin,
  signup,
  checkUsername,
  checkEmail,
  login
};