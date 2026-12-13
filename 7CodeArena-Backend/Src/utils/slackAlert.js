const axios = require("axios");

const sendSlackAlert = async (message) => {
  try {
    await axios.post(process.env.SLACK_WEBHOOK_URL, {
      text: `🚨 SECURITY ALERT:\n${message}`
    });
  } catch (err) {
    console.error("Slack alert failed:", err.message);
  }
};

module.exports = sendSlackAlert;