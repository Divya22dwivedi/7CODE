const express = require('express');
const shopRouter = express.Router();
const shopController = require('../controllers/shopController');

const adminMiddleware = require('../middlewares/adminMiddleware');
const requirePermission = require('../middlewares/requirePermissionMiddleware');
const userMiddleware = require('../middlewares/userMiddleware');

// 1. Public / User route to get shop catalog by category (e.g., /api/shop/catalog/coin)
shopRouter.get('/catalog/:category', userMiddleware, shopController.getShopCatalog);

// 2. User route to purchase an item / pack
shopRouter.post('/purchase', userMiddleware, shopController.purchaseItem);

// 3. Admin route to create a shop item with 'shop:create' permission
shopRouter.post(
    '/create',
    adminMiddleware,
    requirePermission('shop:create'),
    shopController.createShopItem
);

// 4. Admin route to update a shop item with 'shop:update' permission
shopRouter.put(
    '/update/:id',
    adminMiddleware,
    requirePermission('shop:update'),
    shopController.updateShopItem
);

// 5. Admin route to delete a shop item with 'shop:delete' permission
shopRouter.delete(
    '/delete/:id',
    adminMiddleware,
    requirePermission('shop:delete'),
    shopController.deleteShopItem
);

module.exports = shopRouter;