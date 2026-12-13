const express = require('express');
const recommendRouter = express.Router();
const recommendController = require('../controllers/recommendController');

const adminMiddleware = require('../middlewares/adminMiddleware');
const requirePermission = require('../middlewares/requirePermissionMiddleware');
const userMiddleware = require('../middlewares/userMiddleware');

// Public route to fetch recommendation section content for the UI
recommendRouter.get('/getrecommendations', userMiddleware, recommendController.getRecommendations);

// Admin route to create recommendation sections with 'recommendation:create' permission
recommendRouter.post(
    '/create',
    adminMiddleware,
    requirePermission('recommendation:create'),
    recommendController.createRecommendation
);

// Admin route to update recommendation sections with 'recommendation:update' permission
recommendRouter.put(
    '/update/:id',
    adminMiddleware,
    requirePermission('recommendation:update'),
    recommendController.updateRecommendation
);

// Admin route to delete recommendation sections with 'recommendation:delete' permission
recommendRouter.delete(
    '/delete/:id',
    adminMiddleware,
    requirePermission('recommendation:delete'),
    recommendController.deleteRecommendation
);

module.exports = recommendRouter;