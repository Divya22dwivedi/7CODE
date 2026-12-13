import React, { useState, useEffect } from 'react';
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import axiosClient from "../../utils/axiosClient";
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";
import AchievementShareCard from "./AchievementShareCard"; // 👈 1. Import Share Card Component

export default function AchievementsOverlay() {
  const { closeOverlay } = useGame();

  // ✅ Zustand
  const coins = useGameStore((s) => s.coins);
  const updateAfterClaim = useGameStore((s) => s.updateAfterClaim);

  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);

  // 📸 State for Sharing Modal
  const [selectedShareData, setSelectedShareData] = useState(null); // { achievement, milestone }

  /* ---------------- FETCH ---------------- */
  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const res = await axiosClient.get("/achievement/getachievements");
        setAchievements(res.data);
      } catch (err) {
        console.error("Failed to load achievements", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  /* ---------------- CLAIM ---------------- */
  const handleClaim = async (achievementId, tier) => {
    try {
      const res = await axiosClient.post(
        "/achievement/claimachievements",
        { achievementId, tier }
      );

      // ✅ Update Zustand (coins, vouchers, powerUps etc.)
      if (updateAfterClaim) {
        updateAfterClaim(res.data);
      }

      // ✅ Update UI locally
      setAchievements((prev) =>
        prev.map((a) => {
          if (a._id !== achievementId) return a;

          return {
            ...a,
            milestones: a.milestones.map((m) =>
              m.tier === tier ? { ...m, claimed: true } : m
            ),
          };
        })
      );
    } catch (err) {
      console.error("Claim failed", err);
      alert(err.response?.data?.error || "Failed to claim reward");
    }
  };

  /* ---------------- HELPERS ---------------- */
  const getFireCount = (tier) => {
    return tier || 1;
  };

  /* ---------------- LOADING ---------------- */
  if (loading) {
    return <div style={{ color: "white", padding: 20, textAlign: "center" }}>Loading achievements...</div>;
  }

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.35 }}
      style={styles.wrapper}
    >
      {/* HEADER */}
      <div style={styles.header}>
        <button style={styles.backBtn} onClick={() => closeOverlay(null)}>
          <ArrowLeft size={22} color="#fff" />
        </button>

        <h3 style={styles.headerTitle}>Achievements</h3>

        <span style={styles.progress}>
          {achievements.reduce((acc, a) => {
            return acc + a.milestones.filter((m) => m.claimed).length;
          }, 0)}
          /
          {achievements.reduce((acc, a) => acc + a.milestones.length, 0)}
        </span>
      </div>

      {/* LIST */}
      <div style={styles.list}>
        {achievements.map((a) =>
          a.milestones.map((m) => {
            const unlocked = m.unlocked;
            const isClaimed = m.claimed;
            const fireCount = getFireCount(m.tier);

            // ✅ Ensure userValue does not exceed the target visually/textually
            const displayValue = Math.min(a.userValue || 0, m.target);

            return (
              <div
                key={`${a._id}_tier_${m.tier}`}
                style={{
                  ...styles.card,
                  opacity: unlocked ? 1 : 0.4,
                  cursor: unlocked ? "pointer" : "default",
                }}
                // 👈 2. Card click par Share Modal open karne ke liye (Optional: sirf unlocked par trigger hoga)
                onClick={() => {
                  if (unlocked) {
                    setSelectedShareData({ achievement: a, milestone: m });
                  }
                }}
              >
                <div style={styles.left}>
                  {/* Achievement Image or Icon Fallback */}
                  {a.image ? (
                    <img src={a.image} alt={a.title} style={styles.iconImg} />
                  ) : (
                    <div style={styles.icon}>🏆</div>
                  )}

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px", flex: 1 }}>
                    <div style={styles.title}>
                      {a.title}
                    </div>

                    {/* 📊 DESCRIPTION, PROGRESS BAR & VALUE */}
                    <div style={styles.detailsRow}>
                      <div style={styles.desc}>{a.description}</div>
                      
                      <div style={styles.progressWrapper}>
                        <div style={styles.progressBar}>
                          <div
                            style={{
                              ...styles.progressFill,
                              width: `${(displayValue / m.target) * 100}%`,
                            }}
                          />
                        </div>
                        <span style={styles.progressText}>
                          {displayValue} / {m.target}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT - FIRES & REWARD PRIZE */}
                <div style={styles.right}>
                  {/* 🔥 FIRE (Matches Tier Value exactly) */}
                  <div style={styles.fireRow}>
                    {Array.from({ length: fireCount }).map((_, i) => (
                      <span key={i} style={{ opacity: unlocked ? 1 : 0.3, marginRight: "2px" }}>
                        🔥
                      </span>
                    ))}
                  </div>

                  <div
                    onClick={(e) => {
                      e.stopPropagation(); // 👈 Prevents parent card click event (Share modal) from firing when clicking the reward claim button
                      if (unlocked && !isClaimed)
                        handleClaim(a._id, m.tier);
                    }}
                    style={{
                      ...styles.rewardBox,
                      background: !unlocked
                        ? "#2a2a2a"
                        : isClaimed
                        ? "#22c55e"
                        : "#22c55e",
                      cursor:
                        unlocked && !isClaimed ? "pointer" : "default",
                    }}
                  >
                    {isClaimed ? "Claimed" : `+${m.rewardValue} ${m.rewardType}`}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FOOTER COINS (LIVE FROM ZUSTAND) */}
      <div style={styles.footer}>
        Coins: {coins?.toLocaleString() || 0} 🪙
      </div>

      {/* 🚀 3. Render Share Card Modal when `selectedShareData` is present */}
      {selectedShareData && (
        <AchievementShareCard
          achievement={selectedShareData.achievement}
          milestone={selectedShareData.milestone}
          onClose={() => setSelectedShareData(null)}
        />
      )}
    </motion.div>
  );
}

/* ---------------- STYLES ---------------- */
const styles = {
  wrapper: {
    position: "absolute",
    inset: 0,
    background: "#242c3d",
    zIndex: 1000,
    borderRadius: 16,
    padding: "0 24px 24px 24px",
    color: "#fff",
    display: "flex",
    flexDirection: "column",
    border: "4px solid #1a1e25",
  },

  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#1a1e25",
    margin: "0 -24px 18px -24px",
    padding: "14px 24px",
  },

  headerTitle: {
    margin: 0,
    fontSize: 24,
    fontWeight: "bold",
  },

  progress: {
    fontSize: 14,
    color: "#facc15",
    fontWeight: "bold",
  },

  backBtn: {
    background: "#d32f2f",
    border: "none",
    borderRadius: 6,
    padding: 6,
    cursor: "pointer",
  },

  list: {
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 12,
  },

  card: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    background: "#1a1e25",
    padding: 16,
    borderRadius: 10,
  },

  left: {
    display: "flex",
    gap: 14,
    alignItems: "center",
    flex: 1,
    marginRight: 20,
  },

  icon: {
    width: 52,
    height: 52,
    borderRadius: 10,
    background: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 24,
    flexShrink: 0,
  },

  iconImg: {
    width: 52,
    height: 52,
    borderRadius: 10,
    objectFit: "cover",
    background: "#333",
    flexShrink: 0,
  },

  title: {
    fontWeight: "bold",
    fontSize: 16,
  },

  detailsRow: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },

  desc: {
    fontSize: 13,
    color: "#aaa",
  },

  fireRow: {
    fontSize: 15,
    display: "flex",
    alignItems: "center",
  },

  progressWrapper: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
  },

  progressBar: {
    height: 9,
    background: "#333",
    borderRadius: 5,
    overflow: "hidden",
    width: "130px",
  },

  progressFill: {
    height: "100%",
    background: "#22c55e",
  },

  progressText: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "600",
    whiteSpace: "nowrap",
  },

  right: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },

  rewardBox: {
    padding: "10px 16px",
    borderRadius: 8,
    fontSize: 13,
    fontWeight: "bold",
    color: "#fff",
    minWidth: 105,
    textAlign: "center",
  },

  footer: {
    marginTop: 14,
    textAlign: "center",
    fontWeight: "bold",
    color: "#facc15",
    fontSize: 15,
  },
}; 