import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import useGameStore from "../../zustandstore/useGameStore";
import { Trophy } from "lucide-react";

export default function LevelUpModal() {
  const level = useGameStore((state) => state.level);
  const [show, setShow] = useState(false);
  const firstLoad = useRef(true);

  useEffect(() => {
    // Prevents the modal from popping up immediately when the app loads
    if (firstLoad.current) {
      firstLoad.current = false;
      return;
    }

    if (level > 1) {
      setShow(true);
    }
  }, [level]);

  // CRITICAL: If show is false, return null so the overlay doesn't block clicks
  if (!show) return null;

  return (
    <AnimatePresence>
      <div style={styles.overlay}>
        <motion.div
          initial={{ scale: 0.5, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.5, opacity: 0, y: 20 }}
          style={styles.modal}
        >
          <Trophy size={60} color="#facc15" />
          <h2 style={{ color: "#fff", margin: "10px 0", fontSize: "28px" }}>
            LEVEL UP!
          </h2>
          <p style={{ color: "#facc15", fontSize: "32px", fontWeight: 900 }}>
            LEVEL {level}
          </p>
          <button onClick={() => setShow(false)} style={styles.btn}>
            COLLECT REWARD
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.85)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10000, // Higher than everything else
    backdropFilter: "blur(8px)",
    pointerEvents: "auto", // Ensure we can click the "Collect" button
  },
  modal: {
    background: "#111",
    padding: "40px",
    borderRadius: "24px",
    border: "2px solid #facc15",
    textAlign: "center",
    boxShadow: "0 0 50px rgba(250, 204, 21, 0.3)",
    minWidth: "280px",
  },
  btn: {
    marginTop: "20px",
    padding: "12px 30px",
    background: "#facc15",
    color: "#000",
    border: "none",
    borderRadius: "10px",
    fontWeight: "900",
    cursor: "pointer",
    fontSize: "16px",
    textTransform: "uppercase",
  },
};