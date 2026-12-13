const RecommendSection = require('../models/recommendModel');
const redisClient = require('../config/redis');

const CACHE_KEY = "recommendation:sections";
const CACHE_TTL = 3600; // 1 hour

// Reusable Cache Clear Helper
const clearRecommendCache = async () => {
    try {
        const keys = await redisClient.keys(`${CACHE_KEY}:*`);
        if (keys.length > 0) {
            await redisClient.del(keys);
            console.log(`🧹 Cleared ${keys.length} recommendation cache segments.`);
        }
        await redisClient.del(CACHE_KEY);
    } catch (err) {
        console.error("Redis recommendation cache clear error:", err.message);
    }
};

// 1. CREATE A RECOMMENDATION SECTION
exports.createRecommendation = async (req, res) => {
    try {
        const { 
            sectionType, 
            founder, 
            partners, 
            accreditations, 
            teamMembers, 
            isActive 
        } = req.body;

        // Validation for required section type
        if (!sectionType) {
            return res.status(400).json({ 
                success: false, 
                message: "Missing required field: sectionType." 
            });
        }

        const newRecommendation = new RecommendSection({
            sectionType,
            founder: founder || {},
            partners: partners || [],
            accreditations: accreditations || [],
            teamMembers: teamMembers || [],
            isActive: isActive !== undefined ? isActive : true
        });

        await newRecommendation.save();

        // Invalidate Redis cache
        await clearRecommendCache();

        res.status(201).json({ 
            success: true, 
            message: "Recommendation section created successfully", 
            data: newRecommendation 
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                message: "A recommendation section with this type already exists." 
            });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// 2. GET RECOMMENDATIONS (With Redis caching)
exports.getRecommendations = async (req, res) => {
    try {
        const showAll = req.query.all === 'true';
        const sectionType = req.query.type; // e.g., 'insights', 'team', etc.

        const currentCacheKey = sectionType 
            ? `${CACHE_KEY}:${sectionType}:${showAll ? 'all' : 'active'}` 
            : `${CACHE_KEY}:${showAll ? 'all' : 'active'}`;

        // Cache lookup
        const cachedData = await redisClient.get(currentCacheKey);
        if (cachedData) {
            return res.status(200).json({
                success: true,
                data: JSON.parse(cachedData)
            });
        }

        // DB Query Filters
        const filter = {};
        if (sectionType) {
            filter.sectionType = sectionType;
        }
        if (!showAll) {
            filter.isActive = true;
        }

        const recommendations = await RecommendSection.find(filter);

        // Store back in Redis
        await redisClient.set(
            currentCacheKey, 
            JSON.stringify(recommendations), 
            { EX: CACHE_TTL }
        );

        res.status(200).json({
            success: true,
            data: recommendations
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. UPDATE RECOMMENDATION SECTION
exports.updateRecommendation = async (req, res) => {
    try {
        const { id } = req.params;

        // Whitelist array covering all schema fields
        const allowedUpdates = [
            'sectionType',
            'founder',
            'partners',
            'accreditations',
            'teamMembers',
            'isActive'
        ];
        
        const updates = {};
        allowedUpdates.forEach(field => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        const updatedRecommendation = await RecommendSection.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedRecommendation) {
            return res.status(404).json({ 
                success: false, 
                message: "Recommendation section not found" 
            });
        }

        // Cache refresh
        await clearRecommendCache();

        res.status(200).json({ 
            success: true, 
            message: "Recommendation section updated successfully", 
            data: updatedRecommendation 
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ 
                success: false, 
                message: "A recommendation section with this type already exists." 
            });
        }
        res.status(400).json({ success: false, message: error.message });
    }
};

// 4. DELETE RECOMMENDATION SECTION
exports.deleteRecommendation = async (req, res) => {
    try {
        const deletedRecommendation = await RecommendSection.findByIdAndDelete(req.params.id);

        if (!deletedRecommendation) {
            return res.status(404).json({
                success: false,
                message: "Recommendation section not found"
            });
        }

        // Invalidate Redis cache
        await clearRecommendCache();

        res.status(200).json({
            success: true,
            message: "Recommendation section deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};