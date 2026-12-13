const redisClient = require("../config/redis");
const sendSlackAlert = require("./slackAlert");

const ALERT_COOLDOWN = 10 * 60; // 10 minutes

const securityAlert = async ({
  message,
  key = null,
  severity = "WARN",
}) => {
  try {
    if (process.env.NODE_ENV !== "production") return;

    /* ===== Deduplicate ===== */
    if (key) {
      const exists = await redisClient.get(`alert:${key}`);
      if (exists) return;

      await redisClient.set(
        `alert:${key}`,
        "1",
        "EX",
        ALERT_COOLDOWN
      );
    }

    const formattedMessage = `🚨 [${severity}]
${message}
Time: ${new Date().toISOString()}`;

    // Non-blocking
    sendSlackAlert(formattedMessage).catch(err =>
      console.error("Slack Error:", err.message)
    );

  } catch (err) {
    console.error("SecurityAlert Error:", err.message);
  }
};

module.exports = { securityAlert };