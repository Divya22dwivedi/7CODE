const Achievement = require("../models/achievementModel");
const User = require("../models/userModel");
const redisClient = require("../config/redis");

const CACHE_KEY = "game:achievements:active";

/* -------------------------------------------------- */
/* 1. CREATE (ADMIN) */
/* -------------------------------------------------- */

exports.createAchievement = async (req, res) => {
    try {
        // Safety check: ensure key is a string and not a number
        if (req.body.key && typeof req.body.key !== 'string') {
            req.body.key = String(req.body.key);
        }

        const achievement = new Achievement(req.body);
        const saved = await achievement.save();

        // 🔥 Clear cache
        await redisClient.del(CACHE_KEY);

        res.status(201).json(saved);
    } catch (err) {
        console.error("Create Achievement Error:", err.message);
        res.status(400).json({ error: err.message });
    }
};

/* -------------------------------------------------- */
/* 2. GET (USER) - WITH PROGRESS */
/* -------------------------------------------------- */

exports.getAchievements = async (req, res) => {
    try {
        const userId = req.result._id;

        // 1️⃣ Try cache
        let achievements = await redisClient.get(CACHE_KEY);

        if (achievements) {
            achievements = JSON.parse(achievements);
        } else {
            achievements = await Achievement.find({ isActive: true })
                .sort({ order: 1 })
                .lean();

            await redisClient.set(
                CACHE_KEY,
                JSON.stringify(achievements),
                { EX: 60 * 60 * 6 } // 6 hours
            );
        }

        // 2️⃣ Get user
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        // 3️⃣ Merge progress
        const result = achievements.map((a) => {
            const userValue = user[a.key] || 0;

            const milestones = a.milestones.map((m) => {
                const isClaimed = user.claimedMilestones.some(
                    (cm) => cm.achievement.toString() === a._id.toString() && cm.tier === m.tier
                );

                return {
                    ...m,
                    unlocked: userValue >= m.target,
                    claimed: isClaimed,
                };
            });

            return {
                ...a,
                userValue,
                milestones,
            };
        });

        res.status(200).json(result);

    } catch (err) {
        console.error("Get Achievements Error:", err);
        res.status(500).json({ error: err.message });
    }
};

/* -------------------------------------------------- */
/* 3. CLAIM REWARD */
/* -------------------------------------------------- */

exports.claimAchievement = async (req, res) => {
    try {
        const { achievementId, tier } = req.body;
        const userId = req.result._id;

        const achievement = await Achievement.findById(achievementId);
        if (!achievement) {
            return res.status(404).json({ error: "Achievement not found" });
        }

        const milestone = achievement.milestones.find(
            (m) => m.tier === Number(tier)
        );

        if (!milestone) {
            return res.status(400).json({ error: "Invalid milestone tier" });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ error: "User not found" });
        }

        const userValue = user[achievement.key] || 0;

        if (userValue < milestone.target) {
            return res.status(400).json({ error: "Not unlocked yet" });
        }

        const alreadyClaimed = user.claimedMilestones.some(
            (cm) => cm.achievement.toString() === achievementId.toString() && cm.tier === Number(tier)
        );

        if (alreadyClaimed) {
            return res.status(400).json({ error: "Already claimed" });
        }

        const { rewardType, rewardValue } = milestone;

        if (rewardType === 'coins') {
            user.coins += rewardValue;
        } else if (rewardType === 'eventTickets') {
            user.eventTickets += rewardValue;
        } else if (['sparkVoucher', 'ignitionVoucher', 'wildfireVoucher', 'supernovaVoucher'].includes(rewardType)) {
            user.vouchers[rewardType] = (user.vouchers[rewardType] || 0) + rewardValue;
        } else if (['doubleXp', 'shield', 'timeExtension', 'hintBooster'].includes(rewardType)) {
            user.powerUps[rewardType] = (user.powerUps[rewardType] || 0) + rewardValue;
        } else {
            return res.status(400).json({ error: "Invalid reward type" });
        }

        user.claimedMilestones.push({
            achievement: achievement._id,
            tier: milestone.tier,
            claimedAt: new Date()
        });

        await user.save();

        res.status(200).json({
            success: true,
            rewardType,
            rewardValue,
            updatedUserInventory: {
                coins: user.coins,
                eventTickets: user.eventTickets,
                vouchers: user.vouchers,
                powerUps: user.powerUps
            }
        });

    } catch (err) {
        console.error("Claim Achievement Error:", err);
        res.status(500).json({ error: err.message });
    }
};

/* -------------------------------------------------- */
/* 4. ADMIN - GET ALL */
/* -------------------------------------------------- */

exports.getAchievementsForAdmin = async (req, res) => {
    try {
        const achievements = await Achievement.find().sort({ order: 1 });
        res.status(200).json(achievements);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

/* -------------------------------------------------- */
/* 5. UPDATE */
/* -------------------------------------------------- */

exports.updateAchievement = async (req, res) => {
    try {
        if (req.body.key && typeof req.body.key !== 'string') {
            req.body.key = String(req.body.key);
        }

        const updated = await Achievement.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ error: "Achievement not found" });
        }

        // 🔥 Clear cache
        await redisClient.del(CACHE_KEY);

        res.status(200).json(updated);

    } catch (err) {
        console.error("Update Achievement Error:", err.message);
        res.status(400).json({ error: err.message });
    }
};

/* -------------------------------------------------- */
/* 6. DELETE */
/* -------------------------------------------------- */

exports.deleteAchievement = async (req, res) => {
    try {
        const deleted = await Achievement.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ error: "Achievement not found" });
        }

        // 🔥 Clear cache
        await redisClient.del(CACHE_KEY);

        res.status(200).json({ message: "Achievement deleted" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};