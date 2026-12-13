import { useEffect } from "react";

import socket from "./utils/socket";
import { GameProvider } from "./context/GameContext";
import useGameStore from "./zustandstore/useGameStore";

import AppContent from "./app/AppContent";

export default function App() {
  const _id = useGameStore((s) => s._id);

  useEffect(() => {
    if (_id && !socket.connected) {
      socket.auth = { userId: _id };
      socket.connect();
    }
  }, [_id]);

  return (
    <GameProvider>
      <AppContent />
    </GameProvider>
  );
}