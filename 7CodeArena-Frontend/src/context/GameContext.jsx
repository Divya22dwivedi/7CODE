import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";

import useGameStore from "../zustandstore/useGameStore";
import socket, { connectSocket, disconnectSocket } from "../utils/socket";

/* ───────────────────────────── */
/* 🎮 CONTEXT */
const GameContext = createContext(null);

/* ───────────────────────────── */
/* 🧠 PROVIDER */
export function GameProvider({ children }) {
  /* ───────── NAVIGATION STATE ───────── */
  const [screen, setScreen] = useState("LANDINGPAGE");
  const [history, setHistory] = useState([]);
  const [direction, setDirection] = useState("down");
  const [payload, setPayload] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  /* ───────── OVERLAYS ───────── */
  const [overlayStack, setOverlayStack] = useState([]);

  /* ───────── GLOBAL UI ───────── */
  const [chatOpen, setChatOpen] = useState(false);

  /* ───────── ZUSTAND STATE ───────── */
  const _id = useGameStore((s) => s._id);
  const level = useGameStore((s) => s.level);
  const coins = useGameStore((s) => s.coins);
  const guildId = useGameStore((s) => s.guildId || null);

  const addCoins = useGameStore((s) => s.addCoins);
  const addXP = useGameStore((s) => s.addXP);

  /* ───────── USER OBJECT (STATE ONLY) ───────── */
  const user = useMemo(
    () => ({
      _id,
      level,
      coins,
      guildId,
    }),
    [_id, level, coins, guildId]
  );

  /* ───────── USER ACTIONS ───────── */
  const actions = useMemo(
    () => ({
      addCoins,
      addXP,
    }),
    [addCoins, addXP]
  );

  /* ───────────────────────────── */
  /* 🚀 NAVIGATION ACTIONS */

  const navigate = useCallback(
    (nextScreen, dir = "down", data = null) => {
      if (isTransitioning) return;

      setIsTransitioning(true);
      setDirection(dir);
      setPayload(data);
      setHistory((prev) => [...prev, screen]);
      setOverlayStack([]);
      setScreen(nextScreen);
      setChatOpen(false);

      setTimeout(() => setIsTransitioning(false), 300);
    },
    [isTransitioning, screen]
  );

  const goBack = useCallback(() => {
    if (isTransitioning) return;

    setHistory((prev) => {
      if (!prev.length) return prev;

      const last = prev[prev.length - 1];

      setIsTransitioning(true);
      setScreen(last);
      setDirection("up");

      setTimeout(() => setIsTransitioning(false), 300);

      return prev.slice(0, -1);
    });
  }, [isTransitioning]);

  /* ───────────────────────────── */
  /* 🧩 OVERLAY ACTIONS */

  const openOverlay = useCallback((name, data = null) => {
    setPayload(data);
    setOverlayStack((prev) => [...prev, name]);
  }, []);

  const replaceOverlay = useCallback((name, data = null) => {
    setPayload(data);

    setOverlayStack((prev) =>
      prev.length ? [...prev.slice(0, -1), name] : [name]
    );
  }, []);

  const closeOverlay = useCallback(() => {
    setOverlayStack((prev) => prev.slice(0, -1));
  }, []);

  const clearOverlays = useCallback(() => {
    setOverlayStack([]);
  }, []);

  /* ───────────────────────────── */
  /* 🔌 SOCKET CONNECTION */

  useEffect(() => {
    if (!_id) return;

    connectSocket(_id);

    const handleReconnect = () => {
      console.log("🔄 Reconnected, rejoining server...");
      socket.emit("rejoin", { userId: _id });
    };

    socket.on("connect", handleReconnect);

    return () => {
      socket.off("connect", handleReconnect);
      disconnectSocket();
    };
  }, [_id]);

  /* ───────────────────────────── */
  /* ⚡ CONTEXT VALUE (OPTIMIZED) */

  const value = useMemo(
    () => ({
      /* state */
      screen,
      history,
      direction,
      payload,
      isTransitioning,
      overlay: overlayStack[overlayStack.length - 1] || null,
      overlayStack,
      user,
      chatOpen,

      /* actions */
      setChatOpen,
      navigate,
      goBack,
      openOverlay,
      replaceOverlay,
      closeOverlay,
      clearOverlays,

      /* game actions */
      ...actions,
    }),
    [
      screen,
      history,
      direction,
      payload,
      isTransitioning,
      overlayStack,
      user,
      chatOpen,
      navigate,
      goBack,
      openOverlay,
      replaceOverlay,
      closeOverlay,
      clearOverlays,
      actions,
    ]
  );

  return (
    <GameContext.Provider value={value}>{children}</GameContext.Provider>
  );
}

/* ───────────────────────────── */
/* 🪝 CUSTOM HOOK */

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
};