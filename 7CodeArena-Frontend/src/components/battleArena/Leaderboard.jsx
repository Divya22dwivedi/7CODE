import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";

const tabs = ["My League", "Friends", "Country", "World"];

export default function Leaderboard() {
  const { closeOverlay } = useGame();
  const [active, setActive] = useState(2); // default Country

  return (
    <motion.div style={styles.wrapper}>
      {/* TOP BAR */}
      <div style={styles.top}>
        <button style={styles.back} onClick={() => closeOverlay(null)}>
          <ArrowLeft size={22} />
        </button>

        <div style={styles.tabs}>
          {tabs.map((t, i) => (
            <button
              key={t}
              onClick={() => setActive(i)}
              style={{
                ...styles.tab,
                ...(active === i ? styles.tabActive : {}),
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* CONTENT */}
      <div style={styles.content}>
        {active === 2 && <LeaderboardTable type="country" />}
        {active === 3 && <LeaderboardTable type="world" />}
      </div>
    </motion.div>
  );
}

/* ---------------- TABLE ---------------- */

function LeaderboardTable({ type }) {
  const players = [
    { rank: 1, name: "O I 9 OLD", club: "PORTU AL 999^", coins: "44.75B", level: 646 },
    { rank: 2, name: "HBD ABDURRAHMAN", club: "UNIVERSO LATINO", coins: "35.30B", level: 382 },
    { rank: 3, name: "TG - @Tecsen007", club: "No Club", coins: "30.65B", level: 312 },
    { rank: 4, name: "Destroza lesvis", club: "CESAR.CDMX", coins: "26.80B", level: 453 },
    { rank: 5, name: "IMPERANTES", club: "", coins: "26.50B", level: 710 },
    { rank: 944063, name: "saket", club: "No Club", coins: "0", level: 2, me: true },
  ];

  return (
    <div>
      {/* HEADER */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          🌍 {type === "country" ? "Country" : "World"}
        </div>

        <div style={styles.timer}>Ends in: 4d 22h 42m</div>

        <div style={styles.prizeBox}>
          <div>1. 40</div>
          <div>2. 20</div>
          <div>3. 10</div>
        </div>

        <button style={styles.lastWeek}>Last week results</button>
      </div>

      {/* TABLE HEADER */}
      <div style={styles.tableHead}>
        <span style={{ width: 80 }}>RANK</span>
        <span style={{ flex: 1 }}>NAME</span>
        <span style={{ width: 140, textAlign: "right" }}>
          WEEKLY WINNINGS
        </span>
      </div>

      {/* LIST */}
      <div style={styles.list}>
        {players.map((p, i) => (
          <div
            key={i}
            style={{
              ...styles.row,
              ...(p.me ? styles.meRow : {}),
            }}
          >
            {/* RANK */}
            <div style={styles.rank}>
              {p.rank <= 3 ? (
                <span style={styles.medal}>{["🥇", "🥈", "🥉"][p.rank - 1]}</span>
              ) : (
                `#${p.rank}`
              )}
            </div>

            {/* AVATAR */}
            <div style={styles.avatar}></div>

            {/* LEVEL */}
            <div style={styles.level}>⭐ {p.level}</div>

            {/* INFO */}
            <div style={styles.info}>
              <div style={styles.name}>{p.name}</div>
              <div style={styles.club}>{p.club || "No Club"}</div>
            </div>

            {/* COINS */}
            <div style={styles.coins}>
              {p.coins} 🪙
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {
  wrapper: {
    position: "absolute",
    inset: 0,
    background: "#2b2f36",
    display: "flex",
    flexDirection: "column",
  },

  top: {
    background: "#1f2228",
    padding: 10,
  },

  back: {
    background: "#dc2626",
    border: "none",
    color: "#fff",
    padding: 6,
    borderRadius: 6,
    marginBottom: 8,
    cursor: "pointer",
  },

  tabs: {
    display: "flex",
    gap: 6,
  },

  tab: {
    flex: 1,
    padding: "8px 0",
    background: "#3a3a3a",
    color: "#fff",
    border: "none",
    borderRadius: 6,
    fontWeight: 700,
    cursor: "pointer",
  },

  tabActive: {
    background: "#555",
  },

  content: {
    flex: 1,
    padding: 12,
    overflow: "hidden",
  },

  /* HEADER */
  header: {
    background: "#3a3a3a",
    padding: "10px 12px",
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },

  headerLeft: {
    fontWeight: 800,
    fontSize: 18,
    color: "#facc15",
  },

  timer: {
    fontSize: 12,
    color: "#ccc",
  },

  prizeBox: {
    fontSize: 12,
    marginLeft: "auto",
    marginRight: 10,
    textAlign: "right",
  },

  lastWeek: {
    background: "#2563eb",
    border: "none",
    color: "#fff",
    padding: "6px 10px",
    borderRadius: 6,
    cursor: "pointer",
  },

  /* TABLE HEAD */
  tableHead: {
    display: "flex",
    padding: "6px 10px",
    fontSize: 12,
    color: "#bbb",
  },

  list: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },

  row: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: "#3a3a3a",
    padding: "10px 12px",
    borderRadius: 8,
  },

  meRow: {
    background: "linear-gradient(90deg, #14532d, #166534)",
    border: "1px solid #22c55e",
  },

  rank: {
    width: 70,
    fontWeight: 800,
  },

  medal: {
    fontSize: 18,
  },

  avatar: {
    width: 40,
    height: 40,
    borderRadius: "50%",
    background: "#555",
  },

  level: {
    background: "#444",
    padding: "4px 6px",
    borderRadius: 6,
    fontSize: 12,
  },

  info: {
    flex: 1,
  },

  name: {
    fontWeight: 800,
    color: "#fff",
  },

  club: {
    fontSize: 12,
    color: "#bbb",
  },

  coins: {
    width: 140,
    textAlign: "right",
    color: "#facc15",
    fontWeight: 800,
  },
};