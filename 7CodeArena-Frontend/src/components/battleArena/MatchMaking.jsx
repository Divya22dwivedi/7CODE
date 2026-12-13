import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";
import socket from "../../utils/socket";
import CoinAnimation from "./CoinAnimation";
import LiveFeed2 from "./LiveFeed2";

/* ───────────────────────────── */
/* CONSTANTS */
/* ───────────────────────────── */
const STAGES = {
  SEARCHING: 1,
  FOUND: 2,
  POT: 3,
  START: 4,
};

const SEARCH_MESSAGES = [
  "Finding opponent...",
  "Matching skill...",
  "Balancing match...",
  "Almost ready...",
];

/* ───────────────────────────── */
/* MAIN COMPONENT */
/* ───────────────────────────── */

export default function MatchMaking() {
  const { navigate, closeOverlay } = useGame();

  /* ───────── ZUSTAND STORE HOOKS ───────── */
  const {
    matchData,
    startMatch,
    startQuestion,
    addCoins,
    addXP,
    updateStats,
    opponentAnswered: storeOpponentAnswered,
  } = useGameStore();
  const setStoreState = useGameStore.setState;

  /* ───────── LOCAL STATE ───────── */
  const [stage, setStage] = useState(STAGES.SEARCHING);
  const [opponent, setOpponent] = useState(null);
  const [match, setMatch] = useState(null);
  const [coinTrigger, setCoinTrigger] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [searchMsgIndex, setSearchMsgIndex] = useState(0);

  /* ───────── REFS ───────── */
  const joinedRef = useRef(false);
  const timeoutRef = useRef([]);
  const searchIntervalRef = useRef(null);
  const cancelledRef = useRef(false);
  const matchActiveRef = useRef(true);
  const navigatedRef = useRef(false);

  const userId = matchData?.userId;
  const room = matchData?.room;
  const userName = matchData?.userName;

  /* ───────── SAFE TIMEOUT ───────── */
  const setSafeTimeout = (fn, delay) => {
    const t = setTimeout(fn, delay);
    timeoutRef.current.push(t);
  };

  const clearAllTimeouts = () => {
    timeoutRef.current.forEach(clearTimeout);
    timeoutRef.current = [];
  };

  /* ───────── SOCKET MATCHMAKING ───────── */
  useEffect(() => {
    if (!userId || !room?._id) return;

    cancelledRef.current = false;
    matchActiveRef.current = true;
    navigatedRef.current = false;

    const joinMatchmaking = () => {
      if (joinedRef.current || cancelledRef.current || navigatedRef.current) {
        return;
      }

      socket.emit("join_matchmaking", {
        arenaRoomId: room._id,
        userId,
        userName: userName || "Player",
      });

      joinedRef.current = true;
    };

    socket.off("connect", joinMatchmaking);
    socket.on("connect", joinMatchmaking);
    if (socket.connected) joinMatchmaking();

    /* ───────── SOCKET EVENTS ───────── */
    const handleMatchFound = (data) => {
      if (!data?.opponent) return;

      const delay = Math.max(0, data.matchAt - Date.now() + 100);
      cancelledRef.current = false;
      matchActiveRef.current = true;

      setSafeTimeout(() => {
        if (cancelledRef.current) return;

        setOpponent(data.opponent);
        setMatch(data);
        setStage(STAGES.FOUND);

        // Show POT
        setSafeTimeout(() => {
          if (cancelledRef.current) return;
          setStage(STAGES.POT);
        }, 1500);

        // Lock match
        setSafeTimeout(() => {
          if (cancelledRef.current) return;
          setIsLocked(true);
          socket.emit("lock_match", { arenaRoomId: room._id });
        }, 4000);
      }, delay);
    };

    const handleMatchCancelled = () => {
      cancelledRef.current = true;
      matchActiveRef.current = false;

      clearAllTimeouts();

      setOpponent(null);
      setMatch(null);
      setIsLocked(false);
      setStage(STAGES.SEARCHING);
    };

    const handleMatchLocked = () => {
      if (cancelledRef.current || !matchActiveRef.current) return;
      setStage(STAGES.START);
    };

    const handleCoinUpdate = ({ coins }) => {
      addCoins(coins);
      setCoinTrigger((p) => p + 1);
    };

    const handleXPUpdate = ({ xp }) => addXP(xp);
    const handleStatsUpdate = ({ won }) => updateStats(won);

    socket.on("match_found", handleMatchFound);
    socket.on("match_cancelled", handleMatchCancelled);
    socket.on("match_locked", handleMatchLocked);
    socket.on("update-coins", handleCoinUpdate);
    socket.on("update-xp", handleXPUpdate);
    socket.on("update-stats", handleStatsUpdate);

    socket.off("match_ready").on("match_ready", (data) => {
      if (!data || !data.questions || !data.opponent) return;

      startMatch({
        roomId: data.roomId,
        opponent: data.opponent,
        questions: data.questions,
      });

      navigatedRef.current = true;

      setTimeout(() => {
        navigate("BATTLEARENA", "down");
      }, 0);
    });

    socket.off("start-question").on("start-question", (data) => {
      startQuestion({
        ...data.question,
        duration: data.duration,
      });
    });

    socket.on("opponent-answered", () => {
      setStoreState({ opponentAnswered: true });
    });

    socket.off("question-result").on("question-result", (data) => {
      setStoreState({
        phase: "result",
        correctAnswer: data.correctAnswer,
        reward: {
          coins: data.coinsEarned,
          xp: data.xpEarned,
        },
      });
    });

    return () => {
      socket.off("connect", joinMatchmaking);
      socket.off("match_found", handleMatchFound);
      socket.off("match_cancelled", handleMatchCancelled);
      socket.off("match_locked", handleMatchLocked);
      socket.off("update-coins", handleCoinUpdate);
      socket.off("update-xp", handleXPUpdate);
      socket.off("update-stats", handleStatsUpdate);
      socket.off("opponent-answered");
      socket.emit("leave-queue", {
        userId,
        arenaRoomId: room._id,
      });

      clearAllTimeouts();
      if (searchIntervalRef.current) clearInterval(searchIntervalRef.current);
      joinedRef.current = false;
    };
  }, [
    room,
    userId,
    userName,
    addCoins,
    addXP,
    updateStats,
    startMatch,
    startQuestion,
    setStoreState,
    navigate,
  ]);

  /* ───────── SEARCH TEXT LOOP ───────── */
  useEffect(() => {
    if (stage !== STAGES.SEARCHING) return;

    let active = true;

    const cycleMessages = () => {
      setSearchMsgIndex((prev) => (prev + 1) % SEARCH_MESSAGES.length);
      if (active) setTimeout(cycleMessages, 1500);
    };

    cycleMessages(); // start immediately

    return () => {
      active = false;
    };
  }, [stage]);

  /* ───────── HANDLE CANCEL ───────── */
  const handleBack = () => {
    if (isLocked) return;

    cancelledRef.current = true;
    joinedRef.current = false;

    socket.emit("leave-queue", {
      userId,
      arenaRoomId: room._id,
    });

    clearAllTimeouts();

    navigate("PLAY_1V1", "up");
    closeOverlay();
  };

  /* ───────── UI ───────── */
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      style={styles.wrapper}
    >
      <div style={styles.topBar}>
        <LiveFeed2 />
        {/* LEFT */}
        <div style={styles.left}>
          {!isLocked && (
            <button style={styles.back} onClick={handleBack}>
              <ArrowLeft size={20} /> Cancel
            </button>
          )}
        </div>

        {/* CENTER */}
        <div style={styles.center}>{room?.name || "Matchmaking"}</div>

        {/* RIGHT */}
        <div style={styles.right}>
          💰 {match?.entryFee ?? room?.entryFee ?? 0}
        </div>
      </div>

      <div style={styles.vsContainer}>
        <VsStage
          stage={stage}
          opponent={opponent}
          searchingText={SEARCH_MESSAGES[searchMsgIndex]}
        />
      </div>

      {stage >= STAGES.POT && (
        <>
          <motion.div
            style={styles.pot}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            TOTAL POT: 💰 {(match?.entryFee ?? room?.entryFee ?? 0) * 2}
          </motion.div>
          <CoinAnimation trigger={coinTrigger} />
        </>
      )}
    </motion.div>
  );
}

/* ───────────────────────────── */
/* VS UI */
/* ───────────────────────────── */
function VsStage({ stage, opponent, searchingText }) {
  const level = useGameStore((state) => state.level);
  return (
    <div style={styles.vsRow}>
      <motion.div
        style={styles.player}
        initial={{ x: -240 }}
        animate={{ x: stage >= STAGES.FOUND ? -60 : 0 }}
      >
        <Avatar />
        <strong>You</strong>
        <span style={{ color: "#facc15", fontWeight: 700 }}>⭐ Lv.{level}</span>
      </motion.div>

      <motion.div
        style={styles.vs}
        animate={{
          y: stage >= STAGES.POT ? -40 : 0,
          scale: stage === STAGES.FOUND ? 1.25 : 1,
        }}
      >
        VS
      </motion.div>

      <motion.div
        style={styles.player}
        initial={{ x: 240 }}
        animate={{ x: stage >= STAGES.FOUND ? 60 : 0 }}
      >
        <Avatar />
        {opponent ? (
          <>
            <strong>{opponent.name}</strong>
            <span style={{ color: "#facc15", fontWeight: 700 }}>
              ⭐ Lv.{opponent.level}
            </span>
          </>
        ) : (
          <span style={{ opacity: 0.6 }}>{searchingText}</span>
        )}
      </motion.div>
    </div>
  );
}

function Avatar() {
  return <div style={styles.avatar} />;
}

/* ───────────────────────────── */
/* STYLES */
/* ───────────────────────────── */
const styles = {
  wrapper: {
    position: "absolute",
    inset: 0,
    background: "#111", // Fallback color
    
    // ⬇️ Direct public folder path (Aapki image filename ke hisaab se path replace karein)
    backgroundImage: `url('/matchmaking/stage3.jpeg')`, 
    
    backgroundSize: "100% 100%",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    color: "#fff",
    borderRadius: 12,
  },
  topBar: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "10px 16px",
  },

  left: {
    zIndex: 2,
  },

  center: {
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    fontWeight: "bold",
    zIndex: 1,
  },

  right: {
    zIndex: 2,
  },
  centerTitle: { textAlign: "center", fontWeight: 800 },
  coins: { justifySelf: "end" },
  back: {
    background: "transparent",
    border: "1px solid #555",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    gap: 6,
    cursor: "pointer",
  },
  vsContainer: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  vsRow: { display: "flex", alignItems: "center", gap: 40 },
  player: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
  },
  avatar: {
    width: 90,
    height: 90,
    background: "#2563eb",
    borderRadius: 14,
  },
  vs: { fontSize: 36, fontWeight: 900, color: "#22c55e" },
  pot: {
    position: "absolute",
    bottom: 28,
    left: "50%",
    transform: "translateX(-50%)",
    fontWeight: 800,
  },
};
