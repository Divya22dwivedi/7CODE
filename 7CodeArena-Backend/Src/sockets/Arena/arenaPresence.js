const guildUsers = new Map();

const broadcastOnlineCount = (io, guildId) => {
  if (!guildId) return;

  const room = io.sockets.adapter.rooms.get(guildId);
  const uniqueUserIds = new Set();

  if (room) {
    room.forEach((socketId) => {
      const s = io.sockets.sockets.get(socketId);
      if (s?.data.userId) uniqueUserIds.add(String(s.data.userId));
    });
  }

  guildUsers.set(guildId, uniqueUserIds);

  io.to(guildId).emit("guild_online_count", { count: uniqueUserIds.size });
  io.to(guildId).emit("guild_online_list", {
    userIds: Array.from(uniqueUserIds),
  });
};

module.exports = {
  guildUsers,
  broadcastOnlineCount,
};
