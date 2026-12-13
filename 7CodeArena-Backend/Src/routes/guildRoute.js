const express = require('express');
const guildRouter = express.Router();
const guildController = require('../controllers/guildController');
const userMiddleware = require("../middlewares/userMiddleware");
  
// Create a guild
guildRouter.post('/create', userMiddleware, guildController.createGuild);

// Search/Fetch list of guilds
guildRouter.get('/getallguild', userMiddleware, guildController.getGuilds);

guildRouter.get('/getmyguild', userMiddleware, guildController.getMyGuild);


// Specific Guild Details (Note the :id)
guildRouter.get('/getguild/:id', userMiddleware, guildController.getGuildById);

// Actions
guildRouter.post('/join/:id', userMiddleware, guildController.joinGuild);
guildRouter.post('/leave', userMiddleware, guildController.leaveGuild);
guildRouter.put('/update/:id', userMiddleware, guildController.updateGuild);

module.exports = guildRouter;