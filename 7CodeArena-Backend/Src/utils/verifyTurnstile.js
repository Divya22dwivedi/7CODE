const axios = require("axios");

const CLOUDFLARE_TEST_SECRET = "1x0000000000000000000000000000000AA";

/**
 * Verifies a Cloudflare Turnstile token against siteverify.
 * Uses Cloudflare's official test secret outside production unless overridden.
 */
const verifyTurnstileToken = async (token, remoteIp) => {
  if (!token) return false;

  const secret =
    process.env.NODE_ENV === "production"
      ? process.env.CLOUDFLARE_TURNSTILE_SECRET_KEY
      : process.env.CLOUDFLARE_TURNSTILE_DEV_SECRET_KEY || CLOUDFLARE_TEST_SECRET;

  const response = await axios.post(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    new URLSearchParams({
      secret,
      response: token,
      remoteip: remoteIp,
    }),
    {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    }
  );

  return Boolean(response.data?.success);
};

module.exports = verifyTurnstileToken;
