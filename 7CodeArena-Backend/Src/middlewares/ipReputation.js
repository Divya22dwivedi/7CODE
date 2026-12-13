const axios = require("axios");

//Block known VPNs / Tor / bad IPs
module.exports = async (req, res, next) => {
  try {
    const ip = req.ip;

    const { data } = await axios.get(
      `https://ipqualityscore.com/api/json/ip/${process.env.IPQS_KEY}/${ip}`
    );

    if (data.fraud_score > 80 || data.proxy || data.tor) {
      return res.status(403).json({
        error: "Suspicious network detected. Signup blocked.",
      });
    }

    next();
  } catch {
    next(); // fail-open to avoid breaking signup
  }
};