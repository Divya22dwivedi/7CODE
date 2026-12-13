import { io } from "socket.io-client";
import useGameStore from "../zustandstore/useGameStore";

const SOCKET_URL = "http://localhost:3000";

const socket = io(SOCKET_URL, {
  autoConnect: false,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  transports: ["websocket"],
});

/* ───────────────────────────── */
/* 🛠 Helper Functions */
/* ───────────────────────────── */
export const connectSocket = (userId) => {
  if (!socket.connected) {
    socket.auth = { userId };
    socket.connect();
  }
};

export const disconnectSocket = () => {
  if (socket.connected) socket.disconnect();
};

/* ───────────────────────────── */
/* 🔔 Global Debug Listeners */
/* ───────────────────────────── */
socket.on("connect", () => {
  console.log("✅ Socket Connected:", socket.id);
});

socket.on("disconnect", (reason) => {
  console.warn("⚠️ Socket Disconnected:", reason);
});

socket.on("connect_error", (err) => {
  console.error("❌ Socket Connection Error:", err.message);
});

socket.on("reconnect_attempt", (attempt) => {
  console.log("🔄 Reconnecting attempt:", attempt);
});

socket.on("reconnect", (attempt) => {
  console.log("✅ Successfully reconnected after attempt:", attempt);

  const state = useGameStore.getState();
  const userId = state.user?._id;
  const room = state.room;

  // Rejoin user session
  if (userId) {
    console.log(`🔄 Rejoining user session for userId: ${userId}`);
    socket.emit("rejoin", { userId });
  }

  // Rejoin matchmaking room if available
  if (userId && room?.id) {
    console.log(`🔄 Rejoining matchmaking room: ${room.id}`);
    socket.emit("join_matchmaking", { arenaRoomId: room.id });
  } else if (!room?.id) {
    console.warn("⚠️ No active room to rejoin after reconnect");
  }
});

/* ───────────────────────────── */
/* 🔄 Zustand Updates on Events */
/* ───────────────────────────── */
socket.on("update-coins", ({ coins }) => {
  useGameStore.getState().addCoins(coins);
});

socket.on("update-xp", ({ experience, level, xpToNextLevel }) => {
  useGameStore.setState({ experience, level, xpToNextLevel });
});

socket.on("update-stats", ({ gamesWon, totalGames, winStreak }) => {
  useGameStore.setState({ gamesWon, totalGames, winStreak });
});

socket.on("update-user", (data) => {
  useGameStore.getState().syncWithBackend(data);
});

export default socket;