import { motion } from "framer-motion";
import { ArrowLeft, Search } from "lucide-react";
import { useGame } from "../../context/GameContext";

export default function FriendsPanel({ onClose }) {
  
      const { closeOverlay } = useGame();

  
  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      style={styles.wrapper}
    >
      {/* HEADER */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={closeOverlay}>
          <ArrowLeft size={22} />
        </button>

        <h3 style={styles.title}>Friends</h3>

        <div style={styles.search}>
          <Search size={16} />
          <input placeholder="Search..." />
        </div>
      </div>

      {/* BODY */}
      <div style={styles.body}>
        <p style={styles.emptyText}>
          You still haven't added any friends!
        </p>
        <p style={styles.subText}>
          Invite friends to play with you or find friends by their Unique ID.
        </p>
      </div>

      {/* FOOTER */}
      <div style={styles.footer}>
        <span>Get 500 coins for each friend who joins!</span>
        <button style={styles.inviteBtn}>Invite Friends</button>
      </div>
    </motion.div>
  );
}

/* ─── STYLES ───────────────────── */

const styles = {
  wrapper: {
    position: "absolute",
    inset: 0,
    background: "#1f1f2b",
    color: "#fff",
    zIndex: 60,
    borderRadius: 12
  },

  header: {
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderBottom: "1px solid #333"
  },

  backBtn: {
    background: "#b91c1c",
    border: "none",
    borderRadius: 6,
    padding: 6,
    color: "#fff",
    cursor: "pointer"
  },

  title: {
    margin: 0,
    fontWeight: 800
  },

  search: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "#2a2a38",
    padding: "4px 8px",
    borderRadius: 6
  },

  body: {
    padding: 24,
    textAlign: "center",
    flex: 1
  },

  emptyText: {
    fontSize: 18,
    fontWeight: 700
  },

  subText: {
    opacity: 0.7,
    marginTop: 8
  },

  footer: {
    padding: 16,
    background: "#232334",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center"
  },

  inviteBtn: {
    background: "linear-gradient(#3b82f6, #2563eb)",
    border: "none",
    color: "#fff",
    padding: "8px 14px",
    borderRadius: 8,
    fontWeight: 700,
    cursor: "pointer"
  }
};
