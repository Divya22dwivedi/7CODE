// middleware/canAccessProblem.js
const UserUnlockedProblem = require('../models/UserUnlockedProblem');

const canAccessProblem = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { problemId } = req.params;

    // Admin/Creator bypass (optional)
    if (req.user.role === 'admin') return next();

    const isUnlocked = await UserUnlockedProblem.exists({ userId, problemId });

    if (!isUnlocked) {
      return res.status(403).json({
        success: false,
        message: "Locked! You must encounter this problem in a Battle Arena to unlock it."
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: "Authorization check failed" });
  }
};

// Route me use karein:
router.get('/problems/:problemId', verifyAuth, canAccessProblem, getProblemDetails);