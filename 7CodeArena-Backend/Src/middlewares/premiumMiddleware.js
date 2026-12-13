// middleware/premiumMiddleware.js
const User = require('../models/userModel');

const checkPremiumStatus = async (req, res, next) => {
  try {
    // 1. req.user should already be populated by your auth middleware
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // 2. Check if user has premium flag and if it hasn't expired
    const now = new Date();
    if (user.isPremium && user.premiumUntil && user.premiumUntil > now) {
      return next(); // User is premium, proceed to the route
    }

    // 3. If expired, update DB automatically (Optional but recommended)
    if (user.isPremium) {
      user.isPremium = false;
      user.subscriptionType = 'none';
      await user.save();
    }

    res.status(403).json({ 
      message: "Access denied. Premium subscription required.",
      code: "PREMIUM_REQUIRED" 
    });
  } catch (error) {
    res.status(500).json({ message: "Server error checking subscription" });
  }
};

module.exports = checkPremiumStatus;