import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { useGame } from "../../context/GameContext";
import VoucherDetailOverlay from "./VoucherDetailOverlay"; 
import axiosClient from "../../utils/axiosClient";

const voucherTypes = [
  { name: "Spark", color: "#3b82f6", price: 10, img: "/blueVoucher2.webp" },
  { name: "Ignition", color: "rgb(241, 72, 72)", price: 20, img: "/redVoucher2.webp" },
  { name: "Wildfire", color: "#aafa15", price: 25, img: "/greenVoucher2.webp" },
  { name: "Supernova", color: "#ef44d8", price: 35, img: "/cosmicVoucher2.webp" },
];

/* --- REUSABLE DROPDOWN (For the list) --- */
function VoucherDropdown({ selected, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const clickOut = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setIsOpen(false); };
    window.addEventListener("mousedown", clickOut);
    return () => window.removeEventListener("mousedown", clickOut);
  }, []);

  return (
    <div ref={dropRef} style={{ position: "relative" }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ ...styles.dropdown, borderColor: selected.color, color: selected.color }}
      >
        <span>{selected.name}</span>
        <ChevronDown size={14} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "0.2s" }} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
            style={styles.menu}
          >
            {voucherTypes.map((v) => (
              <div 
                key={v.name} 
                onClick={() => { onChange(v.name); setIsOpen(false); }}
                style={{ ...styles.menuItem, color: v.color }}
              >
                {v.name}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function VoucherShop() {
  const { closeOverlay } = useGame();
  const [packs, setPacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [activeDetailIndex, setActiveDetailIndex] = useState(null);

  // --- FETCH VOUCHER CATALOG FROM BACKEND ---
  useEffect(() => {
    const fetchVoucherCatalog = async () => {
      try {
        const res = await axiosClient.get("/shop/catalog/voucher");
        if (res.data && res.data.success) {
          const fetchedPacks = res.data.data || res.data.items || [];
          setPacks(fetchedPacks);
          // Initialize selected voucher type for each pack row
          setSelectedTypes(fetchedPacks.map(() => voucherTypes[0]));
        }
      } catch (err) {
        console.error("Failed to fetch voucher shop items:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchVoucherCatalog();
  }, []);

  const handleChange = (index, typeName) => {
    const updated = [...selectedTypes];
    updated[index] = voucherTypes.find(v => v.name === typeName) || voucherTypes[0];
    setSelectedTypes(updated);
  };

  return (
    <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} style={styles.wrapper}>
      <div style={styles.header}>
        <button onClick={closeOverlay} style={styles.back}><ArrowLeft size={20} /></button>
        <div style={styles.title}>VOUCHER SHOP</div>
      </div>

      <div style={styles.container}>
        {loading ? (
          <div style={{ color: "#aaa", textAlign: "center", alignSelf: "center", fontWeight: 700 }}>
            Loading Vouchers...
          </div>
        ) : packs.length === 0 ? (
          <div style={{ color: "#aaa", textAlign: "center", alignSelf: "center", fontWeight: 700 }}>
            No voucher packs available right now.
          </div>
        ) : (
          packs.map((p, i) => {
            const selected = selectedTypes[i] || voucherTypes[0];
            const qty = p.quantity || 1;
            const unitPrice = p.price?.amount || selected.price;
            const totalAmount = qty * unitPrice;

            return (
              <div key={p._id || i} style={styles.rowWrapper}>
                {p.tag && <div style={styles.tag}>{p.tag}</div>}
                <div style={{ ...styles.row, ...(p.tag ? styles.activeBg : styles.inactiveBg) }}>
                  <motion.img 
                    whileHover={{ scale: 1.1 }}
                    src={selected.img} 
                    style={styles.heroImg}
                    onClick={() => setActiveDetailIndex(i)} 
                  />
                  <VoucherDropdown selected={selected} onChange={(val) => handleChange(i, val)} />
                  <div style={styles.rightSection}>
                    <div style={styles.calcText}>
                      <span style={{ color: "#fff" }}>{qty}</span> 
                      <span style={{ color: "#777", margin: "0 4px" }}>×</span> 
                      <span style={{ color: selected.color }}>
                        {p.price?.currency === "INR" ? "₹" : "$"}{unitPrice}
                      </span>
                    </div>
                    <div style={styles.buyGroup}>
                      <div style={styles.totalPrice}>
                        {p.price?.currency === "INR" ? "₹" : "$"}{totalAmount}
                      </div>
                      <button style={styles.buyBtn} onClick={() => setActiveDetailIndex(i)}>BUY</button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <AnimatePresence>
        {activeDetailIndex !== null && packs[activeDetailIndex] && (
          <VoucherDetailOverlay 
            pack={packs[activeDetailIndex]}
            selectedType={selectedTypes[activeDetailIndex] || voucherTypes[0]}
            onTypeChange={(val) => handleChange(activeDetailIndex, val)}
            onClose={() => setActiveDetailIndex(null)}
            voucherTypes={voucherTypes}
            styles={styles}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Exact original styles object
const styles = {
  fullOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000, borderRadius: "12px" },
  bigHeroImg: { width: 140, height: 140, objectFit: "contain", filter: "drop-shadow(0 15px 30px rgba(0,0,0,0.6))", zIndex: 1, cursor: "pointer" },
  wrapper: { position: "absolute", inset: 0, background: "#1a1d23", display: "flex", flexDirection: "column", overflow: "hidden" },
  header: { height: 60, background: "#121418", display: "flex", alignItems: "center", padding: "0 15px", borderBottom: "1px solid #333" },
  back: { background: "none", border: "none", color: "#fff", cursor: "pointer" },
  title: { flex: 1, textAlign: "center", color: "#fff", fontWeight: 900, letterSpacing: 1 },
  container: { flex: 1, padding: "20px", display: "flex", flexDirection: "column", gap: 15, overflowY: "auto" },
  rowWrapper: { position: "relative" },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 15px", borderRadius: 12, height: 70, border: "1px solid #444" },
  activeBg: { background: "linear-gradient(90deg, #1e3a8a 0%, #111827 100%)", borderColor: "#3b82f6" },
  inactiveBg: { background: "#252930" },
  heroImg: { width: 60, height: 60, objectFit: "contain", cursor: 'pointer' },
  dropdown: { padding: "6px 12px", borderRadius: 8, background: "#111", border: "1px solid", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontWeight: 800, fontSize: 13 },
  menu: { position: "absolute", top: "110%", left: 0, background: "#111", borderRadius: 8, width: 120, zIndex: 100, overflow: "hidden" },
  menuItem: { padding: "10px", textAlign: "center", fontWeight: 700, borderBottom: "1px solid #222", cursor: "pointer" },
  rightSection: { display: "flex", alignItems: "center", gap: 20 },
  calcText: { fontSize: 14, fontWeight: 700, fontFamily: "monospace" },
  buyGroup: { display: "flex", alignItems: "stretch", borderRadius: 8, overflow: "hidden", border: "1px solid #22c55e" },
  totalPrice: { background: "#111", color: "#fff", padding: "8px 12px", fontWeight: 800, display: "flex", alignItems: "center" },
  buyBtn: { background: "#22c55e", color: "#000", border: "none", padding: "0 15px", fontWeight: 900, cursor: "pointer" },
  tag: { position: "absolute", top: -8, left: 15, background: "#ef4444", color: "#fff", fontSize: 9, padding: "2px 8px", borderRadius: 4, fontWeight: 900, zIndex: 5 },
  detailModal: { position: "relative", width: "400px", backgroundColor: "#2d323e", borderRadius: "20px", border: "3px solid #4a5064", boxShadow: "0 0 40px rgba(0,0,0,0.8)", overflow: "hidden" },
  radialGlow: { position: "absolute", top: "40%", left: "50%", transform: "translate(-50%, -50%)", width: "350px", height: "350px", background: "radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0) 70%)", pointerEvents: "none", zIndex: 0 },
  closeCircle: { position: "absolute", top: "15px", right: "15px", width: "30px", height: "30px", backgroundColor: "#ef4444", borderRadius: "50%", border: "2px solid #fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 },
  headerText: { fontSize: "24px", fontWeight: "900", textAlign: 'center' },
  detailBody: { padding: "23px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" },
  detailInfoContainer: { width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' },
  detailMath: { display: 'flex', flexDirection: 'column', gap: '2px', fontSize: '14px' },
  detailAmountText: { color: '#fff', fontSize: '18px', fontWeight: '800' },
  detailTotalBlock: { marginTop: '7px', display: 'flex', flexDirection: 'column' },
  detailTotalLabel: { color: '#777', fontSize: '10px', fontWeight: '900', letterSpacing: '1px' },
  detailTotalVal: { color: '#fff', fontSize: '42px', fontWeight: '900' },
  detailBuyBtn: { padding: "12px 40px", backgroundColor: "#22c55e", color: "#fff", border: "none", borderRadius: "12px", fontWeight: "900", fontSize: "18px", cursor: "pointer", boxShadow: "0 6px 0 #15803d", width: '100%' },
};