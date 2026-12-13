import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Edit2 } from "lucide-react";
import { useSelector } from "react-redux";
import axios from "axios"; // Ensure axios is installed
import { useGame } from "../../context/GameContext";
import useGameStore from "../../zustandstore/useGameStore";

export default function UserProfile() {
    const { openOverlay } = useGame();
  
  const { closeOverlay } = useGame();
  
  // 1. Get Auth Data from Redux
  const { user, token } = useSelector((state) => state.auth);
  
  // 2. Get Game Stats and Sync Action from Zustand
  const { 
    cash, 
    coins, 
    uniqueId,
    level, 
    experience, 
    xpToNextLevel, 
    rank,
    gamesWon,
    totalGames,
    winPercentage,
    tournamentsWon,
    totalTournaments,
    winStreak,
    totalWinning,
    syncWithBackend 
  } = useGameStore();

  // 3. Fetch data from Backend on component mount
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get("/api/user/stats", {
          headers: { Authorization: `Bearer ${token}` }
        });
        // This syncs the data with your Zustand store
        syncWithBackend(response.data);
      } catch (err) {
        console.error("Failed to fetch player stats:", err);
      }
    };

    if (token) fetchStats();
  }, [token, syncWithBackend]);

  const progressPercent = xpToNextLevel > 0 ? (experience / xpToNextLevel) * 100 : 0;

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
        <button style={styles.backBtn} onClick={() => closeOverlay(null)}>
          <ArrowLeft size={20} color="#fff" />
        </button>
        <h3 style={styles.headerTitle}>Player Profile</h3>
        <span style={styles.uniqueId}>Unique ID: {uniqueId || "496-964-215-4"}</span>
      </div>

      <div style={styles.mainContainer}>
        {/* TOP SECTION: AVATAR, NAME, XP, AND VIP */}
        <div style={styles.topSection}>
          <div style={styles.profileSummary}>
            <div style={styles.avatarWrapper}>
              <img
  src={user?.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.username || "P")}&background=f9b416&color=000&size=128`}
  alt="profile"
  style={styles.avatarImg}
  onError={(e) => { e.target.src = "/default-avatar.png"; }} // Final safety net
/>
              <div style={styles.editIcon}>
                <Edit2 size={12} color="white" />
              </div>
            </div>

            <div style={styles.identitySection}>
              <div style={styles.nameRow}>
                <img src="https://flagcdn.com/w20/in.png" alt="flag" style={styles.flag} />
                <h2 style={styles.username}>{user?.username || "saket"}</h2>
              </div>
              <div style={styles.xpRow}>
                <span style={styles.xpValue}>{coins.toLocaleString()} 🪙</span>
                <div style={styles.xpBarContainer}>
                  <div style={{ ...styles.xpFill, width: `${progressPercent}%` }} />
                  <div style={styles.levelBadge}>{level}</div>
                </div>
                <span style={styles.xpSubtext}>{experience} / {xpToNextLevel}</span>
              </div>
            </div>
          </div>

          {/* VIP CARD */}
          <div style={styles.vipCard}>
            <div style={styles.vipText}>
              <span>Check Your</span>
              <span style={{ fontWeight: 'bold' }}>VIP Points!</span>
            </div>
            <div style={styles.vipBadge}>VIP</div>
          </div>
        </div>

        <div style={styles.divider} />

        {/* BOTTOM SECTION: STATS & RINGS */}
        <div style={styles.bottomGrid}>
          {/* PLAYER STATS */}
          <div style={styles.statsColumn}>
            <h4 style={styles.sectionHeading}>Player Stats:</h4>
            <div style={styles.statsList}>
              <StatRow label="Rank" value={rank || "Trainee"}  />
              <StatRow label="Games Won" value={`${gamesWon} of ${totalGames}`} />
              <StatRow label="Win Percentage" value={`${winPercentage}%`}  />
              <StatRow label="Tournaments Won" value={`${tournamentsWon} of ${totalTournaments}`} />
              <StatRow label="Win Streak" value={winStreak} />
            </div>
          </div>

          {/* RINGS & ACHIEVEMENTS */}
          <div style={styles.ringsColumn}>
            <div style={styles.totalWinningsRow}>
               <span style={{color: '#facc15', fontSize: 12}}>Total Winnings:</span>
               <span style={{fontWeight: 'bold', fontSize: 14}}> {totalWinning.toLocaleString()} 🪙</span>
            </div>

            <div style={styles.ringArea}>
              {['London', 'Sydney', 'Moscow', 'Miami', 'Dallas'].map((city) => (
                <div key={city} style={styles.ringSlot}>
                  <div style={styles.ringCircle} />
                  <span style={styles.ringLabel}>{city}</span>
                </div>
              ))}
              <div style={styles.ringArrow}>›</div>
            </div>

            <div style={styles.achievementContainer}>
               <h4 style={styles.sectionHeading}>Latest Achievements:</h4>
               <div style={styles.achievementRow}>
                  <div style={styles.achievementBadge}>🇬🇧</div>
                  <div style={styles.achievementBadge}>8</div>
                  <div style={styles.emptyBadge} />
                  <div style={styles.emptyBadge} />
           <button
  style={styles.greenBtn}
  onClick={() => openOverlay("ACHIEVEMENTS")}
>
  Achievements
</button>
               </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function StatRow({ label, value, color = "#fff" }) {
  return (
    <div style={styles.statRow}>
      <span style={styles.statLabel}>{label}:</span>
      <span style={{ ...styles.statValue, color }}>{value}</span>
    </div>
  );
}

const styles = {
  wrapper: {
    position: "absolute", inset: 0,
    background: "#242c3d", zIndex: 10,
    borderRadius: 16, padding: "0 20px 20px 20px",
    color: "#fff", display: "flex", flexDirection: "column",
    border: '4px solid #1a1e25', overflow: 'hidden'
  },
  header: {
    display: "flex", alignItems: "center", justifyContent: 'space-between',
    background: "#1a1e25", margin: '0 -20px 15px -20px', padding: '10px 20px',
  },
  headerTitle: { margin: 0, fontSize: 24, fontWeight: 'bold', letterSpacing: '1px' },
  uniqueId: { fontSize: 12, color: '#facc15', fontWeight: 'bold' },
  backBtn: { background: "#d32f2f", border: "none", borderRadius: 4, padding: 4, cursor: "pointer" },

  mainContainer: { display: 'flex', flexDirection: 'column', flex: 1 },
  topSection: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  profileSummary: { display: 'flex', gap: 15, alignItems: 'center' },
  
  avatarWrapper: { position: 'relative', width: 90, height: 90 },
  avatarImg: { width: "100%", height: "100%", borderRadius: 10, border: '3px solid #4a90e2', background: '#000' },
  editIcon: { position: 'absolute', top: -5, right: -5, background: '#4a90e2', borderRadius: '50%', padding: 4, border: '1px solid #242c3d' },
  
  identitySection: { display: 'flex', flexDirection: 'column', gap: 5 },
  nameRow: { display: 'flex', alignItems: 'center', gap: 8 },
  flag: { width: 24, height: 16, borderRadius: 2 },
  username: { margin: 0, fontSize: 22, fontWeight: 'bold' },
  
  xpRow: { display: 'flex', flexDirection: 'column', marginTop: 5 },
  xpValue: { fontSize: 12, fontWeight: 'bold', marginBottom: 2 },
  xpBarContainer: { position: 'relative', width: 120, height: 10, background: '#111', borderRadius: 10, border: '1px solid #444' },
  xpFill: { height: '100%', background: 'linear-gradient(90deg, #4caf50, #8bc34a)', borderRadius: 10 },
  levelBadge: {
    position: 'absolute', right: -15, top: -10, width: 30, height: 30,
    background: 'url("https://pngimg.com/uploads/star/star_PNG1592.png") center/cover',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: 'bold', fontSize: 12
  },
  xpSubtext: { fontSize: 9, color: '#aaa', marginTop: 2 },

  vipCard: {
    background: '#fff', borderRadius: 40, padding: '5px 10px 5px 20px',
    display: 'flex', alignItems: 'center', gap: 10, border: '2px solid #000'
  },
  vipText: { color: '#000', fontSize: 14, display: 'flex', flexDirection: 'column', lineHeight: 1.1 },
  vipBadge: { 
    background: 'linear-gradient(#e5b567, #b4853d)', padding: '12px 8px', 
    borderRadius: 8, color: '#fff', fontWeight: 'bold', fontSize: 14, border: '1px solid #7a5a2a'
  },

  divider: { height: 1, background: 'rgba(255,255,255,0.1)', margin: '10px 0' },

  bottomGrid: { display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 20, flex: 1 },
  sectionHeading: { color: '#fff', margin: '0 0 10px 0', fontSize: 16, fontWeight: 'bold' },
  
  statsColumn: { display: 'flex', flexDirection: 'column' },
  statsList: { display: 'flex', flexDirection: 'column', gap: 6 },
  statRow: { display: 'flex', justifyContent: 'space-between', padding: '2px 0' },
  statLabel: { color: '#facc15', fontSize: 14, fontWeight: 'bold' },
  statValue: { fontSize: 14, fontWeight: 'bold' },

  ringsColumn: { display: 'flex', flexDirection: 'column', gap: 15 },
  totalWinningsRow: { alignSelf: 'flex-end', display: 'flex', gap: 5, alignItems: 'center' },
  
  ringArea: {
    background: 'rgba(0,0,0,0.3)', borderRadius: 8, padding: 10,
    display: 'flex', alignItems: 'center', gap: 12, position: 'relative'
  },
  ringSlot: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 },
  ringCircle: { width: 50, height: 50, borderRadius: '50%', background: 'radial-gradient(#444, #222)', border: '1px solid #555' },
  ringLabel: { fontSize: 10, color: '#888' },
  ringArrow: { fontSize: 24, color: '#4a90e2', cursor: 'pointer', marginLeft: 'auto' },

  achievementContainer: { background: '#1a1e25', padding: 15, borderRadius: 8 },
  achievementRow: { display: 'flex', gap: 10, alignItems: 'center' },
  achievementBadge: { 
    width: 40, height: 40, background: '#333', borderRadius: 4, 
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 
  },
  emptyBadge: { width: 40, height: 40, background: '#222', borderRadius: 4, border: '1px solid #333' },
  greenBtn: { 
    marginLeft: 'auto', background: '#22c55e', color: '#fff', border: 'none', 
    padding: '10px 15px', borderRadius: 6, fontWeight: 'bold', fontSize: 14, cursor: 'pointer' 
  },
};