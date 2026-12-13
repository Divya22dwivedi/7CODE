import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus } from "lucide-react";
import { useGame } from "../../context/GameContext";
import PowerUpDetailOverlay from "./PowerUpDetailOverlay"; 
import axiosClient from "../../utils/axiosClient";

export default function PowerUpShop() {
  const { closeOverlay } = useGame();
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePack, setActivePack] = useState(null); // Overlay state

  // --- FETCH POWER-UP CATALOG FROM BACKEND ---
  useEffect(() => {
    const fetchPowerUpCatalog = async () => {
      try {
        const res = await axiosClient.get("/shop/catalog/powerUp");
        if (res.data && res.data.success) {
          setPacks(res.data.data || res.data.items || []);
        }
      } catch (err) {
        console.error("Failed to fetch power-up shop items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPowerUpCatalog();
  }, []);

  return (
    <motion.div
      initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
      transition={{ duration: 0.3 }}
      style={styles.wrapper}
    >
      <div style={styles.header}>
        <button onClick={closeOverlay} style={styles.back}><ArrowLeft size={20} /></button>
        <div style={styles.title}>Power-Ups</div>
        <div style={styles.headerRight}>
          <div style={styles.box}>⚡ Boosts <Plus size={14} /></div>
        </div>
      </div>

      <div style={styles.container}>
        {loading ? (
          <div style={{ color: "#aaa", textAlign: "center", gridColumn: "1 / -1", alignSelf: "center", fontWeight: 700 }}>
            Loading Power-Ups...
          </div>
        ) : packs.length === 0 ? (
          <div style={{ color: "#aaa", textAlign: "center", gridColumn: "1 / -1", alignSelf: "center", fontWeight: 700 }}>
            No power-ups available right now.
          </div>
        ) : (
          packs.map((p, i) => (
            <div key={p._id || i} style={styles.rowWrapper}>
              {p.tag && <div style={styles.tag}>{p.tag}</div>}
              {p.isFree && <div style={styles.free}>FREE!</div>}

              <div
                onClick={() => setActivePack(p)} // Row click par overlay open hoga
                style={{
                  ...styles.row,
                  cursor: 'pointer',
                  ...(p.tag ? styles.rowActive : styles.rowInactive),
                }}
              >
                <div style={styles.left}>
                  <div style={p.tag ? styles.base : styles.baseInactive}>
                    {p.subType ? p.subType.toUpperCase() : "BOOST"}
                  </div>
                  <div style={styles.bonus}>+ {p.quantity || 1}x</div>
                  <div style={styles.equal}>=</div>
                  <div style={p.tag ? styles.total : styles.totalInactive}>
                    {p.totalAmount || `${p.quantity || 1} Boosts`} <span style={styles.coin}>⚡</span>
                  </div>
                </div>

                <div style={styles.right}>
                  <div style={styles.price}>
                    {p.price?.currency === "INR" ? "₹" : "$"}
                    {p.price?.amount}
                  </div>
                  <button 
                    style={styles.buy} 
                    onClick={(e) => { e.stopPropagation(); setActivePack(p); }} // Buy button par bhi overlay open hoga
                  >
                    Buy
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- POWER-UP DETAIL OVERLAY --- */}
      <AnimatePresence>
        {activePack && (
          <PowerUpDetailOverlay pack={activePack} onClose={() => setActivePack(null)} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const styles = {
    wrapper: { position: "absolute", inset: 0, background: "#2b2f36", borderRadius: 16, display: "flex", flexDirection: "column", overflow: "hidden" },
    header: { height: 60, background: "#1f2228", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", position: "relative" },
    back: { background: "transparent", border: "none", color: "#fff", cursor: "pointer", zIndex: 2 },
    title: { position: "absolute", left: "50%", transform: "translateX(-50%)", color: "#fff", fontWeight: 800, fontSize: 18 },
    headerRight: { display: "flex", gap: 8 },
    box: { background: "#111", color: "#fff", padding: "6px 10px", borderRadius: 6, fontSize: 12, display: "flex", alignItems: "center", gap: 4 },
    container: { flex: 1, padding: "20px 70px 30px 70px", display: "grid", gridTemplateRows: "repeat(4, 1fr)", gap: 10 },
    rowWrapper: { position: "relative", marginLeft: 40 },
    row: { height: "100%", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", transition: "0.2s" },
    rowActive: { background: "linear-gradient(90deg, #3b0764, #6b21a8)", border: "1px solid #a855f7" },
    rowInactive: { background: "#3a3a3a", border: "1px solid #555" },
    left: { display: "flex", alignItems: "center", gap: 14 },
    base: { width: 110, textAlign: "right", color: "#fff", fontWeight: 800, fontSize: 16 },
    baseInactive: { width: 110, textAlign: "right", color: "#bbb", fontWeight: 800, fontSize: 16 },
    bonus: { background: "#9333ea", color: "#fff", fontWeight: 900, padding: "6px 14px", borderRadius: 6, minWidth: 70, textAlign: "center" },
    equal: { color: "#fff", fontWeight: 800 },
    total: { color: "#e9d5ff", fontWeight: 900, fontSize: 18, display: "flex", alignItems: "center" },
    totalInactive: { color: "#ccc", fontWeight: 900, fontSize: 18, display: "flex", alignItems: "center" },
    coin: { marginLeft: 6 },
    right: { display: "flex", alignItems: "center" },
    price: { background: "#111", padding: "6px 10px", borderRadius: 6, color: "#fff", fontWeight: 700 },
    buy: { background: "linear-gradient(180deg, #a855f7, #7e22ce)", border: "none", borderRadius: 6, padding: "8px 16px", fontWeight: 800, color: "#fff", cursor: "pointer" },
    tag: { position: "absolute", left: -60, top: 6, background: "#dc2626", color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 10px", borderRadius: 4 },
    free: { position: "absolute", top: -12, left: "35%", background: "#22c55e", color: "#fff", fontSize: 10, fontWeight: 800, padding: "2px 10px", borderRadius: 4 },
};