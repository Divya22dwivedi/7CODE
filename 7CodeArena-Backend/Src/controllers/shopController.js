const ShopItem = require('../models/shopModel');
const User = require('../models/userModel');
const redisClient = require('../config/redis');

const CACHE_KEY = "game:shop:active";
const CACHE_TTL = 3600; // 1 hour

// Reusable Cache Clear Helper (Aapke Room controller ki tarah)
const clearShopCache = async () => {
    try {
        const keys = await redisClient.keys(`${CACHE_KEY}:*`);
        if (keys.length > 0) {
            await redisClient.del(keys);
            console.log(`🧹 Cleared ${keys.length} shop cache segments.`);
        }
        await redisClient.del(CACHE_KEY);
    } catch (err) {
        console.error("Redis shop cache clear error:", err.message);
    }
};

// 1. GET SHOP CATALOG BY CATEGORY (With Redis Caching)
exports.getShopCatalog = async (req, res) => {
    try {
        const { category } = req.params;
        const validCategories = ['coin', 'voucher', 'eventTicket', 'powerUp', 'bundle'];
        
        if (!validCategories.includes(category)) {
            return res.status(400).json({ success: false, message: "Invalid shop category enum" });
        }

        const currentCacheKey = `${CACHE_KEY}:${category}`;

        // Redis Cache Lookup
        const cachedItems = await redisClient.get(currentCacheKey);
        if (cachedItems) {
            return res.status(200).json({
                success: true,
                data: JSON.parse(cachedItems)
            });
        }

        // DB Query
        const items = await ShopItem.find({ category, isActive: true }).sort({ createdAt: -1 });

        // Store back in Redis
        await redisClient.set(
            currentCacheKey, 
            JSON.stringify(items), 
            { EX: CACHE_TTL }
        );

        res.status(200).json({ 
            success: true, 
            data: items 
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. PURCHASE ITEM / PACK & FULFILL USER INVENTORY
exports.purchaseItem = async (req, res) => {
    try {
        const { itemId, quantity = 1 } = req.body;
        const userId = req.user._id; // From auth middleware

        if (!itemId) {
            return res.status(400).json({ success: false, message: "Missing required field: itemId." });
        }

        const item = await ShopItem.findById(itemId);
        if (!item || !item.isActive) {
            return res.status(404).json({ success: false, message: "Shop item not found or unavailable." });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ success: false, message: "User not found." });
        }

        // Handle fulfillment based on category & subType
        switch (item.category) {
            case 'coin': {
                const coinVal = parseInt(item.totalAmount.replace(/[^0-9]/g, '')) || item.quantity || 0;
                user.coins += coinVal * quantity;
                break;
            }

            case 'voucher': {
                const voucherKey = `${item.subType}Voucher`; 
                if (user.vouchers && user.vouchers[voucherKey] !== undefined) {
                    user.vouchers[voucherKey] += (item.quantity || 1) * quantity;
                } else {
                    return res.status(400).json({ success: false, message: "Invalid voucher subType configuration." });
                }
                break;
            }

            case 'eventTicket': {
                user.eventTickets += (item.quantity || 1) * quantity;
                break;
            }

            case 'powerUp': {
                if (user.powerUps && user.powerUps[item.subType] !== undefined) {
                    user.powerUps[item.subType] += (item.quantity || 1) * quantity;
                } else {
                    return res.status(400).json({ success: false, message: "Invalid powerUp subType configuration." });
                }
                break;
            }

            case 'bundle': {
                const contents = item.bundleContents;
                
                if (contents.coins) {
                    user.coins += contents.coins * quantity;
                }

                if (contents.eventTickets) {
                    user.eventTickets += contents.eventTickets * quantity;
                }

                if (contents.vouchers && user.vouchers) {
                    ['spark', 'ignition', 'wildfire', 'supernova'].forEach(v => {
                        const vKey = `${v}Voucher`;
                        if (contents.vouchers[v] > 0 && user.vouchers[vKey] !== undefined) {
                            user.vouchers[vKey] += contents.vouchers[v] * quantity;
                        }
                    });
                }

                if (contents.powerUps && user.powerUps) {
                    ['doubleXp', 'shield', 'timeExtension', 'hintBooster'].forEach(p => {
                        if (contents.powerUps[p] > 0 && user.powerUps[p] !== undefined) {
                            user.powerUps[p] += contents.powerUps[p] * quantity;
                        }
                    });
                }
                break;
            }

            default:
                return res.status(400).json({ success: false, message: "Invalid category enum matched." });
        }

        await user.save();

        res.status(200).json({ 
            success: true, 
            message: `Successfully purchased ${item.category} item!`, 
            data: user 
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. ADMIN: CREATE SHOP ITEM (Clears Redis Cache)
exports.createShopItem = async (req, res) => {
    try {
        const newItem = await ShopItem.create(req.body);

        // Invalidate Redis cache
        await clearShopCache();

        res.status(201).json({ 
            success: true, 
            message: "Shop item created successfully",
            data: newItem 
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// 4. ADMIN: UPDATE SHOP ITEM (Clears Redis Cache)
exports.updateShopItem = async (req, res) => {
    try {
        const updated = await ShopItem.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ success: false, message: "Shop item not found" });
        }

        // Invalidate Redis cache
        await clearShopCache();

        res.status(200).json({ 
            success: true, 
            message: "Shop item updated successfully",
            data: updated 
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// 5. ADMIN: DELETE SHOP ITEM (Clears Redis Cache)
exports.deleteShopItem = async (req, res) => {
    try {
        const deleted = await ShopItem.findByIdAndDelete(req.params.id);
        
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Shop item not found" });
        }

        // Invalidate Redis cache
        await clearShopCache();

        res.status(200).json({ 
            success: true, 
            message: "Shop item deleted successfully" 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};