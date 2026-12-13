const express = require('express');
const roomRouter = express.Router();
const roomController = require('../controllers/roomController');

const adminMiddleware = require('../middlewares/adminMiddleware');
const requirePermission = require('../middlewares/requirePermissionMiddleware');
const userMiddleware = require('../middlewares/userMiddleware');

// Public route to get rooms for the UI
roomRouter.get('/getallroom', userMiddleware, roomController.getRooms);

// Admin route with 'room:create' permission
roomRouter.post(
  '/create',
  adminMiddleware,
  requirePermission('room:create'),
  roomController.createRoom
);

// Admin route with 'room:delete' permission
roomRouter.delete(
  '/delete/:id',
  adminMiddleware,
  requirePermission('room:delete'),
  roomController.deleteRoom
);

// Admin route with 'room:update' permission
roomRouter.put(
  '/update/:id',
  adminMiddleware,
  requirePermission('room:update'),
  roomController.updateRoom
);

module.exports = roomRouter;