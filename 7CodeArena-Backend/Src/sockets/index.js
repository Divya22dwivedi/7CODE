const registerArenaSocket = require("./Arena/arenaSocket");
const registerChatSocket = require("./chat/chatSocket");
const registerBattleSocket = require("./battle/battleSocket");

const registerSockets = (io) => {
  io.on("connection", (socket) => {
    console.log(`User connected: ${socket.id}`);

    registerArenaSocket(io, socket);
    registerChatSocket(io, socket);
    registerBattleSocket(io, socket);
  });
};

module.exports = registerSockets;
