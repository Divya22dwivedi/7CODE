const express = require('express');
const achievementRouter = express.Router();
const guildController = require('../controllers/achievementController');
const userMiddleware = require("../middlewares/userMiddleware");
const adminMiddleware = require("../middlewares/adminMiddleware");
const requirePermission = require('../middlewares/requirePermissionMiddleware');

// User routes
achievementRouter.get("/getachievements", userMiddleware, guildController.getAchievements);
achievementRouter.post("/claimachievements", userMiddleware, guildController.claimAchievement);

// Admin routes with specific permissions
achievementRouter.post(
    "/admin/createachievement", 
    adminMiddleware, 
    requirePermission('achievement:create'), 
    guildController.createAchievement
);

achievementRouter.get(
    "/admin/getachievement", 
    adminMiddleware, 
    requirePermission('achievement:read'), 
    guildController.getAchievementsForAdmin
);

achievementRouter.put(
    "/admin/updateachievement/:id", 
    adminMiddleware, 
    requirePermission('achievement:update'), 
    guildController.updateAchievement
);

achievementRouter.delete(
    "/admin/deleteachievement/:id", 
    adminMiddleware, 
    requirePermission('achievement:delete'), 
    guildController.deleteAchievement
);

module.exports = achievementRouter;