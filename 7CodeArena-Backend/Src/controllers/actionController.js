const Action = require('../models/actionModel');
const redisClient = require("../config/redis");

 
// 1. CREATE - Add a new Action Card
exports.createAction = async (req, res) => {
    try {
        const newAction = new Action(req.body);
        const savedAction = await newAction.save();
if (savedAction.isActive) {
   await redisClient.del("game:actions:active");
}
        res.status(201).json(savedAction);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// 2. READ - Get all (already handled in previous step, but for reference)
exports.getActions = async (req, res) => {
    try {
        const CACHE_KEY = "game:actions:active";

        // 1️⃣ Check Redis first
        const cached = await redisClient.get(CACHE_KEY);

        if (cached) {
            console.log("✅ Actions served from Redis");
            return res.status(200).json(JSON.parse(cached));
        }

        // 2️⃣ If not cached → fetch from Mongo
        console.log("📦 Fetching actions from MongoDB");

        const actions = await Action.find({ isActive: true })
            .sort({ order: 1 })
            .lean(); // important for performance

        // 3️⃣ Store in Redis
        await redisClient.set(
            CACHE_KEY,
            JSON.stringify(actions),
            { EX: 60 * 60 * 10 } // 1 hour TTL (optional)
        );

        res.status(200).json(actions);

    } catch (err) {
        console.error("Get Actions Error:", err);
        res.status(500).json({ error: err.message });
    }
};
 
exports.getActionsForAdmin = async (req, res) => {
    try {
        const actions = await Action.find().sort({ order: 1 });
        res.status(200).json(actions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
// 3. UPDATE - Modify existing Card (color, title, payload, etc.)
exports.updateAction = async (req, res) => {
    try {
        const updatedAction = await Action.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedAction) {
            return res.status(404).json({ error: "Action not found" });
        }

        // 🔥 Clear Redis cache
        await redisClient.del("game:actions:active");

        res.status(200).json(updatedAction);

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// 4. DELETE - Remove a Card
exports.deleteAction = async (req, res) => {
    try {
        const deletedAction = await Action.findByIdAndDelete(req.params.id);

        if (!deletedAction) {
            return res.status(404).json({ error: "Action not found" });
        }

        // 🔥 Clear Redis cache
        await redisClient.del("game:actions:active");

        res.status(200).json({ message: "Action card deleted successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};