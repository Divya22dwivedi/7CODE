const Guild = require('../models/Guild');
const User = require('../models/userModel'); // Assuming you have a User model
const mongoose = require('mongoose');

exports.createGuild = async (req, res) => {
    // 1. Start a Session
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { name, emblem, description,extraInfo, language,joinType,minLevel, tags,memberCount } = req.body;
        const userId = req.result.id;

        // 2. Perform operations within the session
        // Create the Guild
        const newGuild = await Guild.create([{
            name,
            emblem,
            description,
            extraInfo,
            language,
            joinType,
            minLevel,
            tags,
            creator: userId,
            members: [userId],
            memberCount
        }], { session });

        // Update User: Deduct coins AND set guildId
        const updatedUser = await User.findOneAndUpdate(
            { _id: userId, coins: { $gte: 500 } }, // Check if they have enough coins
            { 
                $inc: { coins: -500 }, 
                $set: { guildId: newGuild[0]._id } 
            },
            { session, new: true }
        );

        if (!updatedUser) {
            throw new Error("Insufficient coins or User not found");
        }

        // 3. If everything is successful, Commit the transaction
        await session.commitTransaction();
        
        res.status(201).json({ 
            guild: newGuild[0], 
            remainingCoins: updatedUser.coins 
        });

    } catch (error) {
        // 4. If ANY step fails, Rollback everything
        await session.abortTransaction();
        res.status(400).json({ message: error.message });
    } finally {
        // 5. Always end the session
        session.endSession();
    }
};

exports.getGuilds = async (req, res) => {
    try {
        const { search, language, joinType, minLevel } = req.query;
        let query = {};

        if (search) {
            // Searches both name and tags thanks to your text index
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { tags: { $in: [new RegExp(search, 'i')] } },
                {memberCount: { $lt: 49 }}
            ];
        }

        if (language && language !== 'ANY') query.language = language;
        if (joinType && joinType !== 'ANY') query.joinType = joinType;
        if (minLevel) query.minLevel = { $lte: parseInt(minLevel) };

        const guilds = await Guild.find(query)
            .limit(20)
            .sort({ memberCount: -1 })
            .select('name emblem description memberCount joinType minLevel language tags');

        res.status(200).json(guilds);
    } catch (error) {
        res.status(500).json({ message: "Fetch error", error: error.message });
    }
};

exports.joinGuild = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id);
        const user = await User.findById(req.result.id);

        if (!guild) return res.status(404).json({ message: "Guild not found" });
        if (user.guildId) return res.status(400).json({ message: "Already in a guild" });
        if (user.level < guild.minLevel) return res.status(403).json({ message: `Requires Level ${guild.minLevel}` });
if (guild.members.length >= guild.maxMembers) {
            return res.status(400).json({ message: `Neighborhood is full! (Max ${guild.maxMembers})` });
        }
        // Synchronized with your Model Enums
        if (guild.joinType === 'INVITE ONLY') {
            return res.status(403).json({ message: "This guild is Invite Only" });
        }

        if (guild.joinType === 'ANYONE CAN JOIN') {
            guild.members.push(user._id);
            guild.memberCount = guild.members.length;
            user.guildId = guild._id;

            await guild.save();
            await user.save();
            return res.status(200).json({ message: "Joined successfully", guild });
        }

        if (guild.joinType === 'REQUEST TO JOIN') {
            // Logic for pending requests would go here
            return res.status(200).json({ message: "Request sent to Leader" });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getMyGuild = async (req, res) => {
    try {
        // 1. Get user ID from the auth middleware (req.result.id)
        const userId = req.result.id; 
        const user = await User.findById(userId);

        // 2. If user isn't in a guild, return null or 204 No Content
        if (!user.guildId) {
            return res.status(200).json(null);
        }

        // 3. Find and populate the guild the user belongs to
        const guild = await Guild.findById(user.guildId)
            .populate('members', 'username avatar level rank')
            .populate('creator', 'username');

        res.status(200).json(guild);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.leaveGuild = async (req, res) => {
    try {
        const user = await User.findById(req.result.id);
        const guild = await Guild.findById(user.guildId);

        if (!guild) return res.status(404).json({ message: "Guild not found" });

        // Remove user from members
        guild.members = guild.members.filter(m => m.toString() !== user.id);
        guild.memberCount -= 1;
        user.guildId = null;

        // If leader leaves, transfer leadership or delete guild
        if (guild.creator.toString() === user.id) {
            if (guild.members.length > 0) {
                guild.creator = guild.members[0]; // Simple transfer
            } else {
                await Guild.findByIdAndDelete(guild._id);
                await user.save();
                return res.status(200).json({ message: "Guild disbanded" });
            }
        }

        await guild.save();
        await user.save();
        res.status(200).json({ message: "Left guild" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};





// Get a single Guild's full details
exports.getGuildById = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id)
            .populate('members', 'username avatar level rank') // Populate member details
            .populate('creator', 'username');

        if (!guild) return res.status(404).json({ message: "Guild not found" });

        res.status(200).json(guild);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- LEAVE GUILD ---


// --- UPDATE GUILD ---
exports.updateGuild = async (req, res) => {
    try {
        const guild = await Guild.findById(req.params.id);

        // Security: Only the creator can update
        if (guild.creator.toString() !== req.result.id) {
            return res.status(403).json({ message: "Only the leader can edit settings" });
        }

        // Update fields provided in req.body
        const updates = ['emblem', 'description', 'extraInfo', 'language', 'joinType', 'minLevel', 'tags'];
        updates.forEach(field => {
            if (req.body[field] !== undefined) guild[field] = req.body[field];
        });

        const updatedGuild = await guild.save();
        res.status(200).json(updatedGuild);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};