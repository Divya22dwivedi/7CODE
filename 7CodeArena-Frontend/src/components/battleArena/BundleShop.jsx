import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";
import BundleDetailOverlay from "./BundleDetailOverlay";
import axiosClient from "../../utils/axiosClient";

const voucherTypes = [
  { name: "Spark", color: "#3b82f6", price: 10, img: "/blueVoucher2.webp" },
  { name: "Ignition", color: "rgb(241, 72, 72)", price: 20, img: "/redVoucher2.webp" },
  { name: "Wildfire", color: "#aafa15", price: 25, img: "/greenVoucher2.webp" },
  { name: "Supernova", color: "#ef44d8", price: 35, img: "/cosmicVoucher2.webp" },
];

export default function BundleShop() {
  const { closeOverlay } = useGame();
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [activeBundleIndex, setActiveBundleIndex] = useState(null);

  // --- FETCH BUNDLE CATALOG FROM BACKEND ---
  useEffect(() => {
    const fetchBundleCatalog = async () => {
      try {
        const res = await axiosClient.get("/shop/catalog/bundle");
        if (res.data && res.data.success) {
          const items = res.data.data || res.data.items || [];
          setBundles(items);
          // Initialize default voucher type for each fetched bundle row
          setSelectedTypes(items.map(() => voucherTypes[0]));
        }
      } catch (err) {
        console.error("Failed to fetch bundle shop catalog:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBundleCatalog();
  }, []);

  const handleChange = (index, typeName) => {
    const updated = [...selectedTypes];
    updated[index] = voucherTypes.find(v => v.name === typeName) || voucherTypes[0];
    setSelectedTypes(updated);
  };

  const handleBuyClick = async (e, b) => {
    e.stopPropagation();
    if (!b._id) return;

    try {
      const res = await axiosClient.post("/shop/purchase", {
        itemId: b._id,
        quantity: 1
      });
      if (res.data && res.data.success) {
        alert("Bundle Purchased Successfully! Items added to your inventory.");
      }
    } catch (err) {
      alert("Purchase failed: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} style={styles.wrapper}>
      <div style={styles.header}>
        <button onClick={closeOverlay} style={styles.back}><ArrowLeft size={20} /></button>
        <div style={styles.title}>Multi-Reward Bundles</div>
      </div>

      <div style={styles.container}>
        {loading ? (
          <div style={{ color: "#aaa", textAlign: "center", gridColumn: "1 / -1", alignSelf: "center", fontWeight: 700 }}>
            Loading Bundles...
          </div>
        ) : bundles.length === 0 ? (
          <div style={{ color: "#aaa", textAlign: "center", gridColumn: "1 / -1", alignSelf: "center", fontWeight: 700 }}>
            No bundles available right now.
          </div>
        ) : (
          bundles.map((b, i) => {
            const selected = selectedTypes[i] || voucherTypes[0];
            const contents = b.bundleContents || {};
            
            // Dynamic calculations from backend model properties
            const coinVal = contents.coins || 0;
            const voucherCount = contents.vouchers?.[selected.name.toLowerCase()] || 10;
            const voucherTotalCost = voucherCount * selected.price;
            const basePrice = b.price?.amount || 99;
            const totalPrice = basePrice + voucherTotalCost;

            return (
              <div key={b._id || i} style={styles.rowWrapper}>
                {b.tag && <div style={styles.tag}>{b.tag}</div>}
                {b.isFree && <div style={styles.free}>FREE!</div>}

                <div 
                  style={{...styles.row, ...(b.tag ? styles.rowActive : styles.rowInactive)}}
                  onClick={() => setActiveBundleIndex(i)}
                >
                  <div style={styles.left}>
                    {/* Coins */}
                    <div style={styles.coins}>{coinVal > 0 ? `${coinVal} Coins` : "Mega"} 🪙</div>
                    <div style={styles.plus}>+</div>
                    
                    {/* Voucher Preview Image & Dropdown */}
                    <motion.img 
                      src={selected.img} 
                      style={styles.rowVoucherImg} 
                      whileHover={{ scale: 1.1 }}
                    />

                    <div style={styles.voucherBlock}>
                      <div>{voucherCount}</div>
                      <select
                        value={selected.name}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleChange(i, e.target.value)}
                        style={{ ...styles.dropdown, borderColor: selected.color, color: selected.color }}
                      >
                        {voucherTypes.map(v => <option key={v.name} value={v.name}>{v.name}</option>)}
                      </select>
                    </div>

                    {/* Power-ups & Tickets Badge info */}
                    {contents.eventTickets > 0 && (
                      <>
                        <div style={styles.plus}>+</div>
                        <div style={styles.extraBadge}>🎫 {contents.eventTickets} Pass</div>
                      </>
                    )}
                  </div>

                  <div style={styles.right}>
                    <div style={styles.price}>
                      {b.price?.currency === "INR" ? "₹" : "$"}{totalPrice}
                    </div>
                    <button style={styles.buy} onClick={(e) => handleBuyClick(e, b)}>Buy</button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {activeBundleIndex !== null && bundles[activeBundleIndex] && (
          <BundleDetailOverlay 
            bundle={bundles[activeBundleIndex]}
            selectedVoucher={selectedTypes[activeBundleIndex] || voucherTypes[0]}
            onTypeChange={(val) => handleChange(activeBundleIndex, val)}
            onClose={() => setActiveBundleIndex(null)}
            voucherTypes={voucherTypes}
            styles={styles}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

const styles = {
  wrapper: { position: "absolute", inset: 0, background: "#2b2f36", display: "flex", flexDirection: "column", overflow: "hidden", borderRadius: 16 },
  header: { height: 60, background: "#1f2228", display: "flex", alignItems: "center", padding: "0 12px", position: "relative" },
  back: { background: "transparent", border: "none", color: "#fff", cursor: "pointer" },
  title: { position: "absolute", left: "50%", transform: "translateX(-50%)", color: "#fff", fontWeight: 800 },
  container: { flex: 1, padding: "20px 50px", display: "grid", gridTemplateRows: "repeat(7, 1fr)", gap: 10, overflowY: "auto" },
  rowWrapper: { position: "relative", marginLeft: 40 },
  row: { height: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 14px", borderRadius: 10, cursor: 'pointer' },
  rowActive: { background: "linear-gradient(90deg, #0f3d1e, #166534)", border: "1px solid #22c55e" },
  rowInactive: { background: "#3a3a3a", border: "1px solid #555" },
  left: { display: "flex", alignItems: "center", gap: 10 },
  coins: { color: "#ffe066", fontWeight: 900, fontSize: 16 },
  plus: { color: "#fff", fontWeight: 900, fontSize: 14 },
  rowVoucherImg: { width: 32, height: 32, objectFit: "contain" },
  voucherBlock: { display: "flex", alignItems: "center", gap: 4, color: "#fff", fontWeight: 800, fontSize: 14 },
  extraBadge: { background: "#111", color: "#c084fc", padding: "4px 8px", borderRadius: 6, fontSize: 12, fontWeight: 700 },
  dropdown: { background: "#111", border: "2px solid", borderRadius: 6, padding: "2px 6px", cursor: 'pointer', outline: 'none', fontSize: 12 },
  right: { display: "flex", alignItems: "center", gap: 10 },
  price: { background: "#111", padding: "6px 10px", borderRadius: 6, color: "#fff", fontWeight: 700 },
  buy: { background: "linear-gradient(180deg, #22c55e, #16a34a)", border: "none", padding: "8px 16px", borderRadius: 6, color: "#fff", fontWeight: 800, cursor: "pointer" },
  tag: { position: "absolute", left: -60, top: 6, background: "#dc2626", color: "#fff", fontSize: 10, padding: "2px 10px", borderRadius: 4, fontWeight: 800 },
  free: { position: "absolute", top: -12, left: "35%", background: "#22c55e", color: "#fff", fontSize: 10, padding: "2px 10px", borderRadius: 4, fontWeight: 800 },

  // Overlay Specific Styles
  fullOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, borderRadius: 16 },
  detailModal: { position: "relative", width: "400px", backgroundColor: "#3c4051", borderRadius: "20px", border: "4px solid #2a2d3d", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", overflow: "hidden" },
  radialGlow: { position: "absolute", top: "30%", left: "50%", transform: "translate(-50%, -50%)", width: "350px", height: "350px", background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0) 70%)", pointerEvents: "none" },
  closeCircle: { position: "absolute", top: "12px", right: "12px", width: "28px", height: "28px", backgroundColor: "#ef4444", borderRadius: "50%", border: "2px solid #fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 },
  detailBody: { padding: "30px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "15px" },
  detailTitle: { color: "#fff", fontSize: "18px", fontWeight: "900", letterSpacing: "1px" },
  heroSection: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 15, margin: '5px 0' },
  bigHeroImg: { width: 70, height: 70, objectFit: "contain", filter: "drop-shadow(0 10px 20px rgba(0,0,0,0.4))" },
  detailInfoContainer: { display: "flex", flexDirection: "column", gap: "8px", width: '100%' },
  detailPackInfo: { display: "flex", flexDirection: "column" },
  detailTotalVal: { fontSize: "36px", fontWeight: "900", color: "#facc15", lineHeight: 1 },
  detailTotalLabel: { fontSize: "11px", fontWeight: "900", color: "#fff", opacity: 0.6, marginTop: 5 },
  detailMath: { fontSize: "14px", display: "flex", gap: "12px", justifyContent: "center", color: "#ddd", fontWeight: 700 },
  detailBuyBtn: { width: "100%", padding: "14px", background: "linear-gradient(180deg, #22c55e, #16a34a)", border: "none", borderRadius: "10px", color: "#fff", fontWeight: "900", fontSize: "18px", cursor: "pointer", boxShadow: "0 4px 0 #065f46" },
};