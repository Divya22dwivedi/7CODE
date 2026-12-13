import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";
import SpinOption from "./SpinOption"; // This contains your SpinOverlay

export default function PlayMinigames() {
  const { closeOverlay } = useGame();
  const [showSpin, setShowSpin] = useState(false);

  // 1. Launch the Game View
  if (showSpin) {
    return <SpinOption onClose={() => setShowSpin(false)} />;
  }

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
        <button style={styles.back} onClick={closeOverlay}>
          <ArrowLeft size={22} />
        </button>
        <span style={styles.title}>Minigames</span>
      </div>

      {/* CARDS */}
      <div style={styles.cards}>
        <GameCard title="Surprise Boxes" badge="4" color="#8BC34A" />
        
        {/* Click handler added here */}
        <GameCard 
          title="Spin and Win" 
          badge="2" 
          subtitle="Ready!" 
          color="#FFD54F" 
          onClick={() => setShowSpin(true)} 
        />
        
        <GameCard title="Scratch and Win" badge="1" color="#E91E63" />
      </div>
    </motion.div>
  );
}

/* ---------------- CARD ---------------- */

function GameCard({ title, subtitle, badge, color, onClick }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      style={{ ...styles.card, background: color }}
    >
      {badge && <div style={styles.badge}>{badge}</div>}
      <div>
        <div style={styles.cardTitle}>{title}</div>
        {subtitle && <div style={styles.sub}>{subtitle}</div>}
      </div>
    </motion.div>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 190,
    background: "#2b2b2b",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 -10px 40px rgba(0,0,0,0.6)"
  },

  header: {
    height: 46,
    display: "flex",
    alignItems: "center",
    padding: "0 12px",
    background: "#1f1f1f",
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    gap: 10
  },

  back: {
    background: "transparent",
    border: "none",
    color: "#fff",
    cursor: "pointer"
  },

  title: {
    color: "#fff",
    fontWeight: 600,
    fontSize: 15
  },

  cards: {
    flex: 1,
  padding: 14,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: 16
  },

  card: {
    position: "relative",
    width:220,
    height:"100%",
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    color: "#000",
    textAlign: "center",
    cursor: "pointer",
    boxShadow: "inset 0 0 0 2px rgba(0,0,0,0.15)"
  },

  cardTitle: {
    fontSize: 14
  },

  sub: {
    fontSize: 11,
    marginTop: 4
  },

  badge: {
    position: "absolute",
    top: -6,
    right: -6,
    background: "#00c853",
    color: "#fff",
    width: 22,
    height: 22,
    borderRadius: "50%",
    fontSize: 12,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  }
};
