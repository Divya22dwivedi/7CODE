const AuditLog = require("../models/AuditLog");

/**
 * Extract clean client IP address supporting reverse proxies
 */
const getClientIp = (req) => {
  if (!req) return null;
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || null;
};

/* ===============================
   BASE LOGGER (Single Source)
================================= */
const baseLog = async ({
  action,
  req,
  user = null,
  success,
  emailId = null,
  username = null,
  reason = null,
  metadata = {},
}) => {
  try {
    const ip = getClientIp(req);
    const userAgent = req?.headers ? req.headers["user-agent"] : null;

    await AuditLog.create({
      user,
      action,
      emailId,
      username,
      ip,
      userAgent,
      success,
      reason,
      metadata,
    });
  } catch (err) {
    // Fail-safe: Audit failure should never crash core user logic
    console.error("🔥 AuditLog Error:", err.message);
  }
};

/* ===============================
   STANDARD HELPERS
================================= */
const logSignup = (data) => baseLog({ action: "SIGNUP", ...data });
const logLogin = (data) => baseLog({ action: "LOGIN", ...data });
const logLogout = (data) => baseLog({ action: "LOGOUT", ...data });
const logRateLimit = (data) => baseLog({ action: "RATE_LIMIT", ...data });

/* ===============================
   GOOGLE AUTH & CUSTOM ACTIONS
================================= */
const logGoogleAuth = (data) => baseLog({ ...data });

module.exports = {
  logSignup,
  logLogin,
  logLogout,
  logRateLimit,
  logGoogleAuth,
  baseLog,
};