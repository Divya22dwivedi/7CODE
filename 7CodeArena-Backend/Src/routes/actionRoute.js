const express = require('express');
const actionRouter = express.Router();
const actionController = require('../controllers/actionController');
const adminMiddleware = require("../middlewares/adminMiddleware");
const userMiddleware = require("../middlewares/userMiddleware");
const requirePermission = require('../middlewares/requirePermissionMiddleware');

// Public / User route for the game home screen
actionRouter.get('/getallaction', userMiddleware, actionController.getActions);

// Admin-only routes with specific permissions
actionRouter.get(
    '/getallactionforadmin', 
    adminMiddleware, 
    requirePermission('action:read'), 
    actionController.getActionsForAdmin
);

actionRouter.post(
    '/create',
    adminMiddleware, 
    requirePermission('action:create'), 
    actionController.createAction
);

actionRouter.put(
    '/update/:id',
    adminMiddleware, 
    requirePermission('action:update'), 
    actionController.updateAction
);

actionRouter.delete(
    '/delete/:id',
    adminMiddleware, 
    requirePermission('action:delete'), 
    actionController.deleteAction
);

module.exports = actionRouter;