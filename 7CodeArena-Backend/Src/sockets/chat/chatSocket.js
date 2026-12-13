const Message = require("../../models/Message");

const lastMessageTime = new Map();
const COOLDOWN_MS = 1500;

const registerChatSocket = (io, socket) => {
  socket.on("send_message", async (data, callback) => {
    try {
      const now = Date.now();
      if (now - (lastMessageTime.get(socket.id) || 0) < COOLDOWN_MS) {
        return callback?.({ status: "error", message: "Too fast!" });
      }

      lastMessageTime.set(socket.id, now);

      const newMessage = new Message({
        guildId: data.guildId,
        arenaRoomId: data.arenaRoomId,
        senderId: data.senderId,
        senderName: data.senderName,
        senderAvatar: data.senderAvatar,
        senderLevel: data.senderLevel,
        text: data.text,
        type: data.type || "text",
      });

      const savedMsg = await newMessage.save();

      if (data.guildId)
        socket
          .to(data.guildId)
          .emit("receive_message", { ...data, _id: savedMsg._id });
      if (data.arenaRoomId)
        io.to(data.arenaRoomId).emit("receive_message", {
          ...data,
          _id: savedMsg._id,
        });

      callback?.({ status: "ok", dbId: savedMsg._id });
    } catch {
      callback?.({ status: "error", message: "Internal server error" });
    }
  });

  socket.on(
    "disconnect",
    () => {
      lastMessageTime.delete(
        socket.id
      );
    }
  );

  socket.on(
    "send_reaction",
    async ({ messageId, emoji, userId, userName, guildId }) => {
      try {
        if (!messageId || messageId.toString().length < 20) return;

        const message = await Message.findById(messageId);
        if (!message) return;

        const filtered = (message.reactions || []).filter(
          (r) => String(r.userId) !== String(userId),
        );
        filtered.push({ emoji, userId, userName });

        message.reactions = filtered;
        await message.save();

        io.to(guildId).emit("receive_reaction", {
          messageId,
          emoji,
          userId,
          userName,
        });
      } catch (err) {
        console.error("Reaction error:", err);
      }
    },
  );
};

module.exports = registerChatSocket;
