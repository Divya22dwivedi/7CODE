const Room = require('../models/room');
const redisClient = require('../config/redis');

const CACHE_KEY = "game:rooms:active";
const CACHE_TTL = 3600; // 1 hour

// Reusable Cache Clear Helper
const clearRoomCache = async () => {
    try {
        const keys = await redisClient.keys(`${CACHE_KEY}:*`);
        if (keys.length > 0) {
            await redisClient.del(keys);
            console.log(`🧹 Cleared ${keys.length} room cache segments.`);
        }
        await redisClient.del(CACHE_KEY);
    } catch (err) {
        console.error("Redis cache clear error:", err.message);
    }
};

// 1. CREATE A NEW ROOM
exports.createRoom = async (req, res) => {
    try {
        const { 
            name, 
            prize, 
            entryFee, 
            levelRequired, 
            bg, 
            bgImage, 
            nameImage, 
            matchMakingImage,
            emblemIcon, 
            type, 
            isActive, 
            totalBundles,
            winsRequiredForEmblem,
            rules,
            ruleType,
            prerequisites
        } = req.body;

        // Validation for required fields
        if (!name || prize === undefined || entryFee === undefined || !type) {
            return res.status(400).json({ 
                success: false, 
                message: "Missing required fields: name, prize, entryFee, or type." 
            });
        }

        // Create the room document with all updated fields
        const newRoom = new Room({
            name,
            prize,
            entryFee,
            levelRequired: levelRequired !== undefined ? levelRequired : 1,
            bg: bg || "#d11727",
            bgImage: bgImage || null,
            nameImage: nameImage || null,
            matchMakingImage: matchMakingImage || null,
            emblemIcon: emblemIcon || null,
            type,
            isActive: isActive !== undefined ? isActive : true,
            totalBundles: totalBundles || 0,
            winsRequiredForEmblem: winsRequiredForEmblem !== undefined ? winsRequiredForEmblem : 1,
            
            // Nested Rules
            rules: {
                winning: {
                    description: rules?.winning?.description || '',
                    pointsOrScore: rules?.winning?.pointsOrScore || 0
                },
                losing: {
                    description: rules?.losing?.description || '',
                    penalty: rules?.losing?.penalty || 0
                }
            },

            // Rule Type
            ruleType: ruleType || 'standard',

            // Nested Prerequisites
            prerequisites: {
                topics: prerequisites?.topics || [],
                minMatchesPlayed: prerequisites?.minMatchesPlayed || 0,
                minMatchesWon: prerequisites?.minMatchesWon || 0,
                minTournamentsWon: prerequisites?.minTournamentsWon || 0,
                requiredEmblems: prerequisites?.requiredEmblems || [],
                requiredTrophies: prerequisites?.requiredTrophies || [],
                requiredRank: prerequisites?.requiredRank || [],
                customConditions: prerequisites?.customConditions || []
            }
        });

        await newRoom.save();

        // Invalidate Redis cache
        await clearRoomCache();

        res.status(201).json({ 
            success: true, 
            message: "Room created successfully", 
            data: newRoom 
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                message: "Room with this name already exists." 
            });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// 2. GET ROOMS (With caching & query filters)
exports.getRooms = async (req, res) => {
    try {
        const showAll = req.query.all === 'true';
        const roomType = req.query.type || 'battle';

        const currentCacheKey = showAll 
            ? `${CACHE_KEY}:${roomType}:all` 
            : `${CACHE_KEY}:${roomType}`;

        // Cache lookup
        const cachedRooms = await redisClient.get(currentCacheKey);
        if (cachedRooms) {
            return res.status(200).json({
                success: true,
                data: JSON.parse(cachedRooms)
            });
        }

        // DB Query Filters
        const filter = {};
        if (roomType !== 'all') {
            filter.type = roomType;
        }
        if (!showAll) {
            filter.isActive = true;
        }

        let query = Room.find(filter).sort({ levelRequired: 1 });

        if (!showAll) {
            query = query.limit(25);
        }

        const rooms = await query;

        // Store back in Redis
        await redisClient.set(
            currentCacheKey, 
            JSON.stringify(rooms), 
            { EX: CACHE_TTL }
        );

        res.status(200).json({
            success: true,
            data: rooms
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. UPDATE ROOM
exports.updateRoom = async (req, res) => {
    try {
        const { id } = req.params;

        // Updated Whitelist array covering all schema fields
        const allowedUpdates = [
            'name', 
            'prize', 
            'entryFee', 
            'levelRequired', 
            'bg', 
            'bgImage', 
            'nameImage', 
            'matchMakingImage', 
            'emblemIcon', 
            'type', 
            'isActive', 
            'totalBundles',
            'winsRequiredForEmblem',
            'rules',
            'ruleType',
            'prerequisites'
        ];
        
        const updates = {};
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const updatedRoom = await Room.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedRoom) {
            return res.status(404).json({ 
                success: false, 
                message: "Room not found" 
            });
        }

        // Cache refresh
        await clearRoomCache();

        res.status(200).json({ 
            success: true, 
            message: "Room updated successfully", 
            data: updatedRoom 
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                message: "Room with this name already exists." 
            });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// 4. DELETE ROOM
exports.deleteRoom = async (req, res) => {
    try {
        const deletedRoom = await Room.findByIdAndDelete(req.params.id);

        if (!deletedRoom) {
            return res.status(404).json({
                success: false,
                message: "Room not found"
            });
        }

        // Invalidate Redis cache
        await clearRoomCache();

        res.status(200).json({
            success: true,
            message: "Room deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};