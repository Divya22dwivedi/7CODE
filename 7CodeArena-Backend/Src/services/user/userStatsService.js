const User = require("../../models/userModel");

const getExploreStats = async (req, res) => {
  try {
    // Total users across India / globally registered accounts
    const totalUsers = await User.countDocuments();

    // State-wise user count
    const stateStats = await User.aggregate([
      {
        $match: {
          state: {
            $exists: true,
            $nin: [null, ""],
          },
        },
      },
      {
        $group: {
          _id: {
            $trim: {
              input: "$state",
            },
          },
          count: {
            $sum: 1,
          },
        },
      },
      {
        $sort: {
          count: -1,
        },
      },
    ]);

    // Convert aggregation result into:
    // { "Tamil Nadu": 27, "Karnataka": 12, ... }
    const stateUsers = {};

    stateStats.forEach((item) => {
      stateUsers[item._id] = item.count;
    });

    return res.status(200).json({
      success: true,
      totalUsers,
      stateUsers,
    });
  } catch (err) {
    console.error("Explore Stats Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch explore stats",
    });
  }
};

const watchAdReward = async (req, res) => {
    try {
        const userId = req.result._id;
        const now = new Date();
        const todayStr = now.toDateString();

        // 1. First, find the user to check if we need to reset the daily count
        let user = await User.findById(userId);
        const lastResetStr = new Date(user.lastVideoReset).toDateString();

        if (todayStr !== lastResetStr) {
            await User.updateOne(
                { _id: userId },
                { $set: { videoRewardCount: 0, lastVideoReset: now } }
            );
        }

        // 2. ATOMIC UPDATE: Only update IF count < 5
        // This prevents "Double Spend" attacks better than a transaction
        const updatedUser = await User.findOneAndUpdate(
            { _id: userId, videoRewardCount: { $lt: 5 } }, 
            { 
                $inc: { coins: 100, videoRewardCount: 1 },
                $set: { lastVideoReset: now }
            },
            { new: true } // Return the updated document
        );

        if (!updatedUser) {
            return res.status(400).json({ error: "Daily limit reached or User not found" });
        }

        res.status(200).json({
            coins: updatedUser.coins,
            videoRewardCount: updatedUser.videoRewardCount,
            message: "100 coins added!"
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to process reward" });
    }
};

const claimHourlyBonus = async (req, res) => {
    try {
        const userId = req.result._id;
        const now = new Date();
        const nextTime = new Date(now.getTime() + 3600000);

        // This ONLY succeeds if the current time is past the nextBonusTime
        const user = await User.findOneAndUpdate(
            { _id: userId, nextBonusTime: { $lte: now } },
            { 
                $inc: { coins: 25 },
                $set: { nextBonusTime: nextTime }
            },
            { new: true }
        );

        if (!user) {
            return res.status(400).json({ error: "Bonus not ready yet" });
        }

        res.status(200).json({
            coins: user.coins,
            nextBonusTime: user.nextBonusTime
        });
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
};


const getUserStats = async (req, res) => {
  try {
    if (!req.result?._id) {
      return res.status(401).json({ error: "Unauthorized" });
    }

const user = await User.findById(req.result._id).select(
  "_id username cash coins nextBonusTime videoRewardCount level experience xpToNextLevel rank uniqueId gamesWon totalGames winPercentage winStreak tournamentsWon totalTournaments totalWinning lastVideoReset"
);
    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    const now = new Date();
    const lastReset = new Date(user.lastVideoReset || 0);

    if (now.toDateString() !== lastReset.toDateString()) {
      user.videoRewardCount = 0;
      user.lastVideoReset = now;

      await User.updateOne(
        { _id: user._id },
        { videoRewardCount: 0, lastVideoReset: now }
      );
    }

    return res.status(200).json({
      _id: user._id,
      username: user.username,
      cash: user.cash,
      coins: user.coins,
      nextBonusTime: user.nextBonusTime,
      videoRewardCount: user.videoRewardCount,
      level: user.level,
      experience: user.experience,
      xpToNextLevel: user.xpToNextLevel,
      rank: user.rank,
      uniqueId: user.uniqueId,
      gamesWon: user.gamesWon || 0,
      totalGames: user.totalGames || 0,
      winPercentage: user.winPercentage || 0,
      winStreak: user.winStreak || 0,
      tournamentsWon: user.tournamentsWon || 0,
      totalTournaments: user.totalTournaments || 0,
      totalWinning: user.totalWinning || 0
    });

  } catch (err) {
    console.error("Stats error:", err);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
};

module.exports = {
  getExploreStats,
  watchAdReward,
  claimHourlyBonus,
  getUserStats
};