const { RateLimiterRedis, RateLimiterMemory  } = require("rate-limiter-flexible");
const redisClient = require("../config/redis");
const { logRateLimit } = require("../utils/auditLogger");
const { securityAlert } = require("../utils/securityAlert");

/* =========================
   MEMORY FALLBACK LIMITER
   (Used if Redis fails)
========================= */
const memoryFallback = new RateLimiterMemory({
  points: 5,
  duration: 60,
});


/* =========================
   Common Redis Options
========================= */
const commonOptions = {
  storeClient: redisClient,
  insuranceLimiter: memoryFallback, // allow traffic if Redis temporarily fails
};



/* =========================
   SIGNUP RATE LIMIT
   5 attempts / 15 min
   Block for 30 min
========================= */
const signupLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:signup",
  points: 5,
  duration: 15 * 60,       // 15 minutes
  blockDuration: 30 * 60,  // 30 minutes
});

/* =========================
   GOOGLE AUTH RATE LIMIT (ADVANCED)
   Multi-layer protection
========================= */

// Per-IP limiter (infrastructure protection)
const googleIpLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:google:ip",
  points: 40,            // 40 attempts
  duration: 15 * 60,
  blockDuration: 30 * 60,
});

// Per-email limiter (account protection)
const googleEmailLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:google:email",
  points: 10,            // 10 attempts per email
  duration: 15 * 60,
  blockDuration: 60 * 60,
});

// Global limiter (flood protection)
const googleGlobalLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:google:global",
  points: 300,
  duration: 5 * 60,
});

/* =========================
   LOGIN RATE LIMIT
   10 attempts / 15 min
   Block for 15 min
========================= */
const loginLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:login",
  points: 10,
  duration: 15 * 60,
  blockDuration: 15 * 60,
});

/* =========================
   AVAILABILITY CHECK LIMIT
   50 requests / 5 min
========================= */
const availabilityLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:availability",
  points: 50,
  duration: 5 * 60,
});

/* =========================
   GLOBAL API LIMIT
   300 requests / 5 min
========================= */
const apiLimiter = new RateLimiterRedis({
  ...commonOptions,
  keyPrefix: "rl:api",
  points: 300,
  duration: 5 * 60,
});

/* =========================
   GOOGLE AUTH MIDDLEWARE
========================= */
const googleAuthRateLimit = async (req, res, next) => {
  try {
    const ipKey = req.ip;
    const emailKey = req.body?.email?.toLowerCase() || req.ip;

    await Promise.all([
      googleIpLimiter.consume(ipKey),
      googleEmailLimiter.consume(emailKey),
      googleGlobalLimiter.consume("global"),
    ]);

    next();
  } catch (err) {

    await logRateLimit({
      req,
      success: false,
      emailId: req.body?.email || null,
      reason: "GOOGLE_RATE_LIMIT",
    });

    securityAlert({
    message: `RATE LIMIT TRIGGERED
Type: LOGIN_RATE_LIMIT
IP: ${req.ip}`,
    key: `ratelimit:${req.ip}`,
    severity: "WARN",
  });

    return res.status(429).json({
      error: "Too many Google login attempts. Please try again later.",
      retryAfter: err.msBeforeNext
        ? Math.ceil(err.msBeforeNext / 1000)
        : null,
    });
  }
};

/* =========================
   KEY GENERATOR
   (userId preferred, fallback to IP)
========================= */
const getKey = (req) => {
  return req.user?.id || req.ip;
};

/* =========================
   MIDDLEWARE FACTORY
========================= */
const createRateLimiter = (limiter, message, actionName) => {
  return async (req, res, next) => {
    try {
      await limiter.consume(getKey(req));
      next();
    } catch (err) {

      /* =========================
         LOG RATE LIMIT
      ========================== */
      await logRateLimit({
        req,
        success: false,
        emailId: req.body?.emailId || null,
        username: req.body?.username || null,
        reason: actionName,
      });

      /* =========================
         SLACK ALERT (Important only)
      ========================== */
      if (actionName !== "API_RATE_LIMIT") {
        await securityAlert(
          `🚨 RATE LIMIT TRIGGERED
Type: ${actionName}
IP: ${req.ip}
User: ${req.user?.id || "Guest"}
Retry After: ${
            err.msBeforeNext
              ? Math.ceil(err.msBeforeNext / 1000)
              : "Unknown"
          } sec`
        );
      }

      return res.status(429).json({
        error: message,
        retryAfter: err.msBeforeNext
          ? Math.ceil(err.msBeforeNext / 1000)
          : null,
      });
    }
  };
};

const usernameAvailabilityRateLimit = async (req, res, next) => {
  try {
    const username = req.query.username?.toLowerCase().trim();

    if (!username || username.length < 4) {
      return next();
    }

    const redisKey = `username:available:${username}`;

    /* =========================
       1️⃣ SKIP LIMITER IF CACHE HIT
    ========================= */
    const cached = await redisClient.get(redisKey);

    if (cached !== null) {
      req.usernameCache = cached; // pass cache to controller
      return next();
    }

    /* =========================
       2️⃣ RATE LIMIT PER IP + USERNAME
    ========================= */
    const key = `${req.ip}:${username}`;
    await availabilityLimiter.consume(key);

    next();
  } catch (err) {
    return res.status(429).json({
      error: "Too many username checks. Please slow down.",
      retryAfter: err.msBeforeNext
        ? Math.ceil(err.msBeforeNext / 1000)
        : null,
    });
  }
};

const emailAvailabilityRateLimit = async (req, res, next) => {
  try {
    const email = req.query.emailId?.toLowerCase().trim();

    if (!email) {
      return next();
    }

    const redisKey = `email:available:${email}`;

    /* =========================
       1️⃣ SKIP LIMITER IF CACHE HIT
    ========================= */
    const cached = await redisClient.get(redisKey);

    if (cached !== null) {
      req.emailCache = cached;
      return next();
    }

    /* =========================
       2️⃣ RATE LIMIT PER IP + EMAIL
    ========================= */
    const key = `${req.ip}:${email}`;
    await availabilityLimiter.consume(key);

    next();

  } catch (err) {
    return res.status(429).json({
      error: "Too many email checks. Please slow down.",
      retryAfter: err.msBeforeNext
        ? Math.ceil(err.msBeforeNext / 1000)
        : null,
    });
  }
};

/* =========================
   EXPORT MIDDLEWARES
========================= */
module.exports = {
  signupRateLimit: createRateLimiter(
    signupLimiter,
    "Too many signup attempts. Try again later.",
    "SIGNUP_RATE_LIMIT"
  ),

  googleAuthRateLimit,

  usernameAvailabilityRateLimit,

  emailAvailabilityRateLimit,

  loginRateLimit: createRateLimiter(
    loginLimiter,
    "Too many login attempts. Try again later.",
    "LOGIN_RATE_LIMIT"
  ),

  availabilityRateLimit: createRateLimiter(
    availabilityLimiter,
    "Too many requests. Please slow down.",
    "AVAILABILITY_RATE_LIMIT"
  ),

  apiRateLimit: createRateLimiter(
    apiLimiter,
    "Too many requests. Please try again later.",
    "API_RATE_LIMIT"
  ),
};