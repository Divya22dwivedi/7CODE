// components/shop/ShopTopBar.jsx
import { ArrowLeft, Plus } from "lucide-react";
import { useGame } from "../../context/GameContext";

export default function ShopTopBar({ title }) {
  const { closeOverlay } = useGame();

  return (
    <div style={styles.bar}>
      {/* BACK */}
      <button style={styles.iconBtn} onClick={closeOverlay}>
        <ArrowLeft size={22} />
      </button>

      {/* TITLE */}
      <h2 style={styles.title}>{title}</h2>

      {/* BALANCES */}
      <div style={styles.balances}>
        <Balance label="💵" value="5" />
        <Balance label="🪙" value="1400" />
      </div>
    </div>
  );
}

function Balance({ label, value }) {
  return (
    <div style={styles.balance}>
      <span>{label}</span>
      <span>{value}</span>
      <Plus size={14} />
    </div>
  );
}

const styles = {
  bar: {
    height: 56,
    background: "#1f1f1f",
    display: "flex",
    alignItems: "center",
    padding: "0 12px",
    gap: 12
  },

  iconBtn: {
    background: "transparent",
    border: "none",
    color: "#fff",
    cursor: "pointer"
  },

  title: {
    flex: 1,
    textAlign: "center",
    margin: 0
  },

  balances: {
    display: "flex",
    gap: 8
  },

  balance: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    background: "#333",
    padding: "4px 8px",
    borderRadius: 6,
    fontSize: 14
  }
};
