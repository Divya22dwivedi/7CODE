const { isPasswordBreached } = require("../services/passwordBreachService");

exports.checkPasswordBreach = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({ breached: false });
    }

    const breached = await isPasswordBreached(password);

    return res.status(200).json({ breached });

  } catch (err) {
    console.error("Breach API error:", err.message);
    return res.status(200).json({ breached: false }); 
    // fail-safe: never block signup if API fails
  }
};