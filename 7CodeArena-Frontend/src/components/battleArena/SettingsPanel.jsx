import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";
import { useDispatch } from "react-redux"; // 1. Import useDispatch
import { logoutUser } from "../../authSlice";   // 2. Import your action
import { useNavigate } from "react-router"; // 3. Import useNavigate

export default function SettingsPanel({ onClose }) {
  
    const { closeOverlay } = useGame();
    const dispatch = useDispatch();           // Initialize dispatch
  const navigate = useNavigate();           // Initialize navigate

  // 4. Create the Logout Handler
  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap(); 
      closeOverlay(); // Close the settings panel
      navigate("/game");  // Redirect to home/landing page
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };
  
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
        <h3 style={styles.title}>Settings</h3>
      </div>

      {/* CONTENT */}
      <div style={styles.body}>
        <Section title="Account">
          <Row label="Logout">
            <ActionButton color="blue" onClick={handleLogout}>Logout</ActionButton>
          </Row>
          <Row label="Cushion Shot">
            <ActionButton color="green">View</ActionButton>
          </Row>
        </Section>

        <Section title="Game Options">
          <Row label="Language">
            <ActionButton color="green">Change</ActionButton>
          </Row>
        </Section>
      </div>
    </motion.div>
  );
}

/* ─── REUSABLE UI ───────────────── */

function Section({ title, children }) {
  return (
    <div style={styles.section}>
      <h4 style={styles.sectionTitle}>{title}</h4>
      {children}
    </div>
  );
}

function Row({ label, children }) {
  return (
    <div style={styles.row}>
      <span>{label}</span>
      {children}
    </div>
  );
}

function ActionButton({ children, color, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        ...styles.actionBtn,
        background:
          color === "green"
            ? "linear-gradient(#22c55e, #16a34a)"
            : "linear-gradient(#ef4444, #b91c1c)"
      }}
    >
      {children}
    </button>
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
    display: "flex",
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

  body: {
    padding: 16,
    overflowY: "auto",
    height: "calc(100% - 60px)"
  },

  section: {
    marginBottom: 20
  },

  sectionTitle: {
    fontSize: 13,
    opacity: 0.7,
    marginBottom: 8
  },

  row: {
    background: "#2a2a38",
    borderRadius: 8,
    padding: "12px 14px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10
  },

  actionBtn: {
    border: "none",
    color: "#fff",
    padding: "6px 14px",
    borderRadius: 6,
    fontWeight: 700,
    cursor: "pointer"
  }
};
