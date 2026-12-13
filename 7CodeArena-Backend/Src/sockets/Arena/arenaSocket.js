const User = require("../../models/userModel");
const Room = require("../../models/room");
const Message = require("../../models/Message");
const { broadcastOnlineCount } = require("./arenaPresence");

const registerArenaSocket = (io, socket) => {
  socket.on(
    "join_arena",
    async ({ arenaRoomId, guildId, userId, userName, sessionCode }) => {
      if (!userId || !arenaRoomId)
        return socket.emit("error", "Missing user or arena room");

      const user = await User.findById(userId);
      if (!user || user.currentSession !== sessionCode) {
        return socket.emit("error", "Invalid session code");
      }

      socket.join(arenaRoomId);
      if (guildId) socket.join(guildId);

      socket.data = {
        userId,
        userName,
        arenaRoomId,
        guildId: guildId || null,
      };

      io.to(arenaRoomId).emit("receive_message", {
        id: `sys-${Date.now()}`,
        senderName: "SYSTEM",
        text: `${userName} has entered the arena.`,
        type: "system",
        timestamp: new Date().toISOString(),
      });

      if (guildId) broadcastOnlineCount(io, guildId);

      try {
        const history = await Message.find({ arenaRoomId })
          .sort({ timestamp: -1 })
          .limit(50);
        socket.emit("chat_history", history.reverse());
      } catch (err) {
        console.error("History fetch error:", err);
      }
    },
  );
};

module.exports = registerArenaSocket;
