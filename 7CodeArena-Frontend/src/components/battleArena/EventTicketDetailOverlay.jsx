import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Ticket } from "lucide-react";
import axiosClient from "../../utils/axiosClient";

export default function EventTicketDetailOverlay({ pack, onClose }) {
  const [loading, setLoading] = useState(false);

  if (!pack) return null;

  const currencySymbol = pack.price?.currency === "INR" ? "₹" : "$";
  const priceAmount = pack.price?.amount || "0";
  const totalDisplay = pack.totalAmount || `${pack.quantity || 1} Tickets`;
  const baseDisplay = pack.baseAmount || `${pack.quantity || 1} Pass`;
  const bonusDisplay = pack.bonusAmount || "Standard";

  // --- HANDLE PURCHASE API CALL ---
  const handlePurchase = async () => {
    if (!pack._id) {
      alert("Invalid pack reference ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.post("/shop/purchase", {
        itemId: pack._id,
        quantity: 1
      });

      if (res.data && res.data.success) {
        alert("Purchase Successful! Event ticket added to your inventory.");
        onClose();
      }
    } catch (err) {
      alert("Purchase failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }}
      style={styles.fullOverlay}
    >
      <motion.div 
        initial={{ scale: 0.8, y: 20 }} 
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20 }}
        style={styles.detailModal}
      >
        <div style={styles.radialGlow} />
        
        <button style={styles.closeCircle} onClick={onClose}>
          <X size={16} color="white" strokeWidth={4} />
        </button>

        <div style={styles.detailBody}>
          <h2 style={styles.detailTitle}>EVENT PASS BATCH</h2>
          
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
            style={styles.bigIconContainer}
          >
            <Ticket size={64} color="#f97316" />
          </motion.div>

          <div style={styles.detailInfoContainer}>
             <div style={styles.detailPackInfo}>
                <span style={styles.detailTotalVal}>{totalDisplay}</span>
                <span style={styles.detailTotalLabel}>EVENT TICKETS</span>
             </div>

             <div style={styles.detailMath}>
                <span style={{color: '#bbb'}}>{baseDisplay} Base</span>
                <span style={{color: '#f97316', fontWeight: 'bold'}}>+ {bonusDisplay}</span>
             </div>
          </div>

          <button 
            style={{
              ...styles.detailBuyBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }} 
            onClick={handlePurchase}
            disabled={loading}
          >
            {loading ? "PROCESSING..." : `BUY FOR ${currencySymbol}${priceAmount}`}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const styles = {
  fullOverlay: { position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, borderRadius: 16 },
  detailModal: { position: "relative", width: "350px", backgroundColor: "#36241b", borderRadius: "20px", border: "4px solid #7c2d12", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", overflow: "hidden" },
  radialGlow: { position: "absolute", top: "40%", left: "50%", transform: "translate(-50%, -50%)", width: "300px", height: "300px", background: "radial-gradient(circle, rgba(249,115,22,0.2) 0%, rgba(0,0,0,0) 70%)", pointerEvents: "none" },
  closeCircle: { position: "absolute", top: "12px", right: "12px", width: "28px", height: "28px", backgroundColor: "#ef4444", borderRadius: "50%", border: "2px solid #fff", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 },
  detailBody: { padding: "30px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" },
  detailTitle: { color: "#fdba74", fontSize: "18px", fontWeight: "900", letterSpacing: "1px" },
  bigIconContainer: { width: "100px", height: "100px", background: "#7c2d12", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", filter: "drop-shadow(0 0 20px rgba(249,115,22,0.4))", cursor: 'pointer' },
  detailInfoContainer: { display: "flex", flexDirection: "column", gap: "10px" },
  detailPackInfo: { display: "flex", flexDirection: "column" },
  detailTotalVal: { fontSize: "48px", fontWeight: "900", color: "#f97316" },
  detailTotalLabel: { fontSize: "12px", fontWeight: "900", color: "#fff", opacity: 0.8 },
  detailMath: { fontSize: "14px", display: "flex", gap: "10px", justifyContent: "center" },
  detailBuyBtn: { width: "100%", padding: "12px", background: "linear-gradient(180deg, #f97316, #c2410c)", border: "none", borderRadius: "10px", color: "#fff", fontWeight: "900", fontSize: "18px", cursor: "pointer", boxShadow: "0 4px 0 #7c2d12" },
};