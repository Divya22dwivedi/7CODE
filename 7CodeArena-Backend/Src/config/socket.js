const { Server } = require("socket.io");
const registerSockets = require("../sockets");

const initializeSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: ["http://localhost:5174", "http://localhost:5173"],
      credentials: true,
    },
  });

  registerSockets(io);

  return io;
};

module.exports = initializeSocket;
