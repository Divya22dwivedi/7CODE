import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import ShopTopBar from "./ShopTopBar";

export default function ShopHome() {
  const { openOverlay } = useGame();

  return (
    <motion.div
      initial={{ y: "100%" }}
      animate={{ y: 0 }}
      exit={{ y: "100%" }}
      transition={{ duration: 0.35, ease: "easeInOut" }}
      style={styles.wrapper}
    >
      <ShopTopBar title="Shop" />

      <div style={styles.grid}>
        <Card
          title="Surprise Boxes"
          color="#2563eb"
          onClick={() => openOverlay("BOXES")}
        />

        <Card
          title="Bundles"
          color="#9333ea"
          onClick={() => openOverlay("BUNDLE")}
        />

        <Card
          title="Social"
          color="#dc2626"
          onClick={() => openOverlay("SOCIAL")}
        />

        {/* IMPORTANT ONES */}
        <Card
          title="Coins"
          color="#f59e0b"
          onClick={() => openOverlay("COIN")}
        />

        <Card
          title="Vouchers"
          color="#22c55e"
          onClick={() => openOverlay("VOUCHER")}
        />

        <Card
          title="Promotions"
          color="#111827"
          onClick={() => openOverlay("PROMOTIONS")}
          disabled
        />
      </div>
    </motion.div>
  );
}

/* ---------------- CARD ---------------- */

function Card({ title, color, onClick, disabled }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        ...styles.card,
        background: color,
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer"
      }}
    >
      {title}
    </button>
  );
}

/* ---------------- STYLES ---------------- */

const styles = {
  wrapper: {
    position: "absolute",
    inset: 0,
    background: "#2b2b2b",
    zIndex: 1000,
    display: "flex",
    flexDirection: "column"
  },

  grid: {
    flex: 1,
    padding: 16,
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gridTemplateRows: "repeat(2, 1fr)",
    gap: 14
  },

  card: {
    borderRadius: 14,
    border: "none",
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    paddingBottom: 14,
    boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.08)"
  }
};
