const express = require("express");
const helpRouter = express.Router();
const helpController = require("../controllers/helpController");

const adminMiddleware = require("../middlewares/adminMiddleware");
const requirePermission = require("../middlewares/requirePermissionMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");

// ==========================================
// PUBLIC / USER ROUTES
// ==========================================
helpRouter.get("/getallarticle", userMiddleware, helpController.getAllArticles);
helpRouter.get("/slug/:slug", userMiddleware, helpController.getArticleBySlug);
helpRouter.get("/category/:category", userMiddleware, helpController.getArticlesByCategory);
helpRouter.get("/search", userMiddleware, helpController.searchArticles);
helpRouter.get("/promoted", userMiddleware, helpController.getPromotedArticles);
helpRouter.post("/helpful", userMiddleware, helpController.markHelpful);

// ==========================================
// ADMIN ROUTES
// ==========================================

// Create Article (with 'help:create' permission)
helpRouter.post(
    "/createarticle", 
    adminMiddleware, 
    requirePermission('help:create'), 
    helpController.createArticle
);

// Update Article (with 'help:update' permission)
helpRouter.put(
    "/updatearticle/:id", 
    adminMiddleware, 
    requirePermission('help:update'), 
    helpController.updateArticle
);

// Delete Article (with 'help:delete' permission)
helpRouter.delete(
    "/deletearticle/:id", 
    adminMiddleware, 
    requirePermission('help:delete'), 
    helpController.deleteArticle
);

module.exports = helpRouter;