import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useGame } from "../../context/GameContext";

export default function HourlyBonus() {
  const { closeOverlay } = useGame();
  const [isCollecting, setIsCollecting] = useState(false);

  // Configuration for the coin fly animation
  const COIN_COUNT = 10;
  const coins = Array.from({ length: COIN_COUNT });

  const handleCollect = () => {
    setIsCollecting(true);
    
    // Play sound here if you have one: new Audio('/sounds/coin-collect.mp3').play();

    // Close the overlay after the animation completes
    setTimeout(() => {
      closeOverlay();
    }, 1200);
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      style={styles.modal}
    >
      {/* --- COIN FLY ANIMATION LAYER --- */}
      <AnimatePresence>
        {isCollecting && coins.map((_, i) => (
          <motion.div
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ 
              // Burst out randomly first, then fly to top-right corner
              x: [(Math.random() - 0.5) * 200, 450], 
              y: [(Math.random() - 0.5) * 200, -450],
              opacity: [1, 1, 0],
              scale: [1, 1.2, 0.5],
              rotate: [0, 360]
            }}
            transition={{ 
              duration: 0.8, 
              delay: i * 0.05, // Staggered effect
              ease: "easeOut" 
            }}
            style={styles.flyingCoin}
          >
            P
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Red Circular Close Button */}
      <button style={styles.closeCircle} onClick={() => closeOverlay()}>
        <X size={16} color="white" strokeWidth={3} />
      </button>

      {/* VIP Ribbon Badge */}
      <div style={styles.vipContainer}>
        <div style={styles.vipCircle}>
          <span style={styles.vipCrown}>👑</span>
          <span style={styles.vipText}>VIP</span>
        </div>
        <div style={styles.multiplierBadge}>x1</div>
      </div>

      <div style={styles.header}>
        <h2 style={styles.headerText}>Hourly Bonus</h2>
      </div>

      <div style={styles.body}>
        <p style={styles.welcomeText}>
          Welcome back,<br />
          you have earned <span style={{color: '#facc15', fontWeight: 'bold'}}>25 Pool Coins!</span>
        </p>

        <div style={styles.rewardContainer}>
          {/* Hide central reward when collecting to emphasize the burst */}
          <motion.div 
            animate={isCollecting ? { scale: 0, opacity: 0 } : { scale: 1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '15px' }}
          >
            <span style={styles.rewardAmount}>25</span>
            <div style={styles.coinStackGraphic}>
               <div style={styles.coinP}>P</div>
            </div>
          </motion.div>
        </div>

        {!isCollecting ? (
          <button style={styles.collectBtn} onClick={handleCollect}>
            COLLECT
          </button>
        ) : (
          <p style={styles.footerText}>Adding to balance...</p>
        )}
      </div>
    </motion.div>
  );
}

const styles = {
  modal: {
    position: "relative",
    width: "440px",
    backgroundColor: "#3c4051",
    borderRadius: "12px",
    border: "4px solid #2a2d3d",
    boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
    overflow: "visible",
  },
  flyingCoin: {
    position: "absolute",
    top: "50%",
    left: "50%",
    width: "30px",
    height: "30px",
    backgroundColor: "#facc15",
    borderRadius: "50%",
    border: "2px solid #000",
    color: "#000",
    fontWeight: "900",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    zIndex: 9999,
    pointerEvents: "none",
  },
  closeCircle: {
    position: "absolute",
    top: "-12px",
    right: "-12px",
    width: "30px",
    height: "30px",
    backgroundColor: "#d32f2f",
    borderRadius: "50%",
    border: "2px solid #fff",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  vipContainer: {
    position: "absolute",
    top: "-15px",
    left: "20px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },
  vipCircle: {
    width: "45px",
    height: "45px",
    background: "linear-gradient(#e5b567, #b4853d)",
    borderRadius: "50%",
    border: "2px solid #fff",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
  },
  vipCrown: { fontSize: "10px" },
  vipText: { fontSize: "12px", fontWeight: "bold", color: "#fff" },
  multiplierBadge: {
    backgroundColor: "#d32f2f",
    color: "#fff",
    fontSize: "10px",
    padding: "2px 6px",
    borderRadius: "4px",
    marginTop: "-5px",
    fontWeight: "bold",
    border: "1px solid #fff",
  },
  header: {
    padding: "15px",
    textAlign: "center",
    borderBottom: "2px solid #2a2d3d",
  },
  headerText: { color: "#facc15", margin: 0, fontSize: "22px", fontWeight: "bold" },
  body: {
    padding: "30px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "20px",
  },
  welcomeText: { color: "#fff", fontSize: "16px", lineHeight: "1.4" },
  rewardContainer: {
    height: "80px", // Fixed height to prevent layout jump
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  rewardAmount: { fontSize: "42px", fontWeight: "900", color: "#facc15" },
  coinStackGraphic: {
    width: "60px",
    height: "60px",
    backgroundColor: "#facc15",
    borderRadius: "50%",
    border: "4px solid #000",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 0 20px rgba(250, 204, 21, 0.4)",
  },
  coinP: { color: "#000", fontWeight: "900", fontSize: "30px" },
  collectBtn: {
    padding: "10px 40px",
    backgroundColor: "#16a34a",
    color: "#fff",
    border: "2px solid #1a1a1a",
    borderRadius: "8px",
    fontWeight: "bold",
    fontSize: "18px",
    cursor: "pointer",
    boxShadow: "0 4px 0 #065f46",
  },
  footerText: { color: "#aaa", fontSize: "13px", fontStyle: "italic" },
};