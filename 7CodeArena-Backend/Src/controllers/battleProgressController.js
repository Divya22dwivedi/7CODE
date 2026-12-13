const battleProgressService = require("../services/battleProgressService");

// ============================================================
// GET PROGRESS
// ============================================================

const getProgress = async (req, res) => {
  try {
    const userId = req.result?._id;

    const {
      roomId,
      stage = 1,
    } = req.query;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "roomId is required.",
      });
    }

    const progress =
      await battleProgressService.getProgress({
        userId,
        roomId,
        stage,
      });

    return res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error(
      "❌ getProgress:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to get battle progress.",
    });
  }
};

// ============================================================
// GET NEXT BUNDLE
// ============================================================

const getNextBundle = async (req, res) => {
  try {
    const userId = req.result?._id;

    const {
      roomId,
      stage = 1,
    } = req.query;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "roomId is required.",
      });
    }

    const result =
      await battleProgressService.getNextBundle({
        userId,
        roomId,
        stage,
      });

    return res.status(200).json({
      success: true,

      data: {
        bundle: result.bundle,
        reason: result.reason,
        progress: result.progress,
      },
    });
  } catch (error) {
    console.error(
      "❌ getNextBundle:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to get next bundle.",
    });
  }
};

// ============================================================
// COMPLETE BUNDLE
// ============================================================

const completeBundle = async (req, res) => {
  try {
    const userId = req.result?._id;

    const {
      roomId,
      bundleId,
      matchId,
    } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    if (!roomId) {
      return res.status(400).json({
        success: false,
        message: "roomId is required.",
      });
    }

    if (!bundleId) {
      return res.status(400).json({
        success: false,
        message:
          "bundleId is required.",
      });
    }

    const progress =
      await battleProgressService.completeBundle({
        userId,
        roomId,
        bundleId,
        matchId: matchId || null,
      });

    return res.status(200).json({
      success: true,
      message:
        "Bundle completed successfully.",
      data: progress,
    });
  } catch (error) {
    console.error(
      "❌ completeBundle:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Failed to complete bundle.",
    });
  }
};

module.exports = {
  getProgress,
  getNextBundle,
  completeBundle,
};