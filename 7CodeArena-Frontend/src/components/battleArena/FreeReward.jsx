import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Clock } from "lucide-react";
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";
import axiosClient from "../../utils/axiosClient";
import VideoAdPlayer from "./VideoAdPlayer";
// --- CUSTOM TIMER HOOK ---
function useCountdown(targetTimestamp) {
  const target = Number(targetTimestamp) || 0;
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (target === 0) return;

    const calculate = () => {
      const remaining = target - Date.now();
      setTimeLeft(remaining > 0 ? remaining : 0);
    };

    calculate(); // Initial check
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [target]); // Triggers when target changes from 0 to real value

  const hours = Math.floor(timeLeft / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft / (1000 * 60)) % 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);

  return {
    timeLeft,
    formatted: `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`,
    isLoading: target === 0,
    isReady: target > 0 && timeLeft <= 0,
  };
}

export default function FreeReward() {
  const { closeOverlay, openOverlay } = useGame();
  const { nextBonusTime, videoRewardCount, updateAfterClaim } = useGameStore();
  // Initialize timer logic
  const { formatted, isReady, isLoading } = useCountdown(nextBonusTime);
  const [showAd, setShowAd] = useState(false);

  const startAd = () => {
    if (videoRewardCount < 5) setShowAd(true);
  };


  if (nextBonusTime === 0) {
    return (
      <div style={styles.modal}>
        <div style={{ display: 'flex', flex: 1, alignItems: 'center', justifyContent: 'center' }}>
           <span className="loading loading-spinner text-warning"></span>
           <p style={{ color: '#fff', marginLeft: '10px' }}>Loading Missions...</p>
        </div>
      </div>
    );
  }


const handleClaimFreeCoins = async () => {
  // 1. Check if the timer actually reached zero
  if (!isReady) return; 

  try {
    // 2. Call your backend API
    // This updates the database and returns the new coin total + next timestamp
    const response = await axiosClient.post("/user/claimbonus");
    
    if (response.status === 200) {
      // 3. Update Zustand Store with the data from MongoDB
      // This ensures your header coins update instantly
      updateAfterClaim({
        coins: response.data.coins,
        nextBonusTime: response.data.nextBonusTime 
      });

      // 4. UI Transition: Close "Daily Missions" and Open "Hourly Bonus"
      closeOverlay();
      openOverlay("HOURLY_BONUS"); 
    }
  } catch (err) {
    console.error("Reward claim failed. Perhaps the server is down or time hasn't truly expired.", err);
  }
};

const handleRewardUser = async () => {
    try {
      const res = await axiosClient.post("/user/watchadreward");
      if (res.status === 200) {
        updateAfterClaim({
          coins: res.data.coins,
          videoRewardCount: res.data.videoRewardCount
        });
        // Optional: you can trigger your coin animation overlay here
        // openOverlay("HOURLY_BONUS"); 
      }
    } catch (err) {
      console.error("Reward failed", err);
    }
  };

return (
    <>
      {/* VIDEO AD OVERLAY - Renders on top of everything when showAd is true */}
      <AnimatePresence>
        {showAd && (
          <VideoAdPlayer 
            onComplete={handleRewardUser} 
            onClose={() => setShowAd(false)} 
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.8, opacity: 0 }}
        style={styles.modal}
      >
        <button style={styles.closeCircle} onClick={() => closeOverlay()}>
          <X size={16} color="white" strokeWidth={3} />
        </button>

        <div style={styles.header}>
          <span style={styles.headerTitle}>7CodeArena Gifts</span>
        </div>

        <div style={styles.innerContainer}>
          {/* HOURLY REWARD BUTTON */}
          <button 
            onClick={handleClaimFreeCoins} 
            disabled={!isReady}
            style={{
              ...styles.rewardBanner,
              filter: isReady ? "none" : "grayscale(0.6) brightness(0.8)",
              cursor: isReady ? "pointer" : "not-allowed",
            }}
          >
            <div style={styles.bannerText}>
              <div style={styles.rewardTitle}>Free Coins</div>
              <div style={styles.rewardAmount}>
                {isReady ? "25 coins!" : "Locked"}
              </div>
            </div>
            <div style={styles.coinWrapper}>
                <div style={styles.coinIconText}>{isReady ? "P" : "🔒"}</div>
            </div>
          </button>

          {/* WATCH VIDEO BUTTON - Triggers startAd */}
          <button 
            onClick={startAd}
            disabled={videoRewardCount >= 5}
            style={{
              ...styles.rewardBanner,
              marginTop: "10px",
              background: "linear-gradient(180deg, #3b82f6 0%, #1d4ed8 100%)",
              filter: videoRewardCount < 5 ? "none" : "grayscale(0.8) opacity(0.7)",
              cursor: videoRewardCount < 5 ? "pointer" : "not-allowed",
            }}
          >
            <div style={styles.bannerText}>
              <div style={styles.rewardTitle}>Watch & Earn</div>
              <div style={styles.rewardAmount}>
                {videoRewardCount < 5 
                  ? `Get 100 Coins (${videoRewardCount}/5)` 
                  : "Come back tomorrow!"}
              </div>
            </div>
            <div style={styles.coinWrapper}>
              <div style={styles.coinIconText}>📺</div>
            </div>
          </button>

          <div style={styles.contentArea}>
             <div style={styles.timerContainer}>
                <span style={styles.timerLabel}>
                  {isReady ? "Reward is ready!" : "New Reward in:"}
                </span>
                <div style={styles.timerValue}>
                   <Clock size={16} color="#facc15" />
                   <span style={{ color: isReady ? "#4ade80" : "#fff" }}>
                      {isLoading ? "SYNCING..." : (isReady ? "00h 00m 00s" : formatted)}
                   </span>
                </div>
             </div>
          </div>
        </div>
      </motion.div>
    </>
  );

}

/* ---------------- STYLES ---------------- */

const styles = {
  modal: {
    position: "relative",
    width: 480,
    height: 350,
    background: "#3c3f51",
    borderRadius: 12,
    display: "flex",
    flexDirection: "column",
    border: "4px solid #2a2d3d",
    boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
  },
  closeCircle: {
    position: "absolute",
    top: -12,
    right: -12,
    width: 32,
    height: 32,
    backgroundColor: "#d32f2f",
    borderRadius: "50%",
    border: "3px solid #fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    zIndex: 1010,
  },
  header: {
    padding: "12px 0",
    textAlign: "center",
    borderBottom: "2px solid #2a2d3d",
    background: "rgba(0,0,0,0.1)",
  },
  headerTitle: {
    color: "#facc15",
    fontSize: 24,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "1px",
  },
  innerContainer: {
    flex: 1,
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: 15,
  },
  rewardBanner: {
    background: "linear-gradient(180deg, #4ade80 0%, #16a34a 100%)",
    borderRadius: 10,
    padding: "12px 25px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "2px solid #1a1a1a",
    boxShadow: "inset 0 2px 4px rgba(255,255,255,0.3)",
    transition: "all 0.2s ease",
    width: "100%",
  },
  bannerText: { textAlign: "left" },
  rewardTitle: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  rewardAmount: { color: "#fff", fontSize: 14, opacity: 0.9 },
  coinWrapper: {
    width: 40,
    height: 40,
    backgroundColor: "#000",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "2px solid #facc15",
  },
  coinIconText: { color: "#facc15", fontWeight: "900", fontSize: 22 },
  contentArea: {
    flex: 1,
    background: "#2a2d3d",
    borderRadius: 10,
    border: "2px solid #1a1a1a",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  timerContainer: { textAlign: "center", display: "flex", flexDirection: "column", gap: 8 },
  timerLabel: { color: "#94a3b8", fontSize: 14, fontWeight: "600" },
  timerValue: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    fontFamily: "monospace",
  },
};