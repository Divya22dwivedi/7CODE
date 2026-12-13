import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import axiosClient from "../../utils/axiosClient"; // Aapke project ka configured axios client

/* --- DROPDOWN COMPONENT (Internal to Overlay/Shop) --- */
function VoucherDropdown({ selected, onChange, voucherTypes, styles }) {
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

      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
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
    </div>
  );
}

export default function VoucherDetailOverlay({ pack, selectedType, onTypeChange, onClose, voucherTypes, styles }) {
  const [loading, setLoading] = useState(false);

  // Fallback calculation agar pack me quantity ya price structure different ho
  const qty = pack.quantity || pack.amount || 1;
  const unitPrice = pack.price?.amount || selectedType.price;
  const totalAmount = qty * unitPrice;

  // --- HANDLE PURCHASE API CALL ---
  const handleConfirmPurchase = async () => {
    if (!pack._id) {
      alert("Invalid pack reference ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.post("/shop/purchase", {
        itemId: pack._id,
        quantity: 1,
        selectedSubType: selectedType.name.toLowerCase() // Backend subType mapping ke liye
      });

      if (res.data && res.data.success) {
        alert("Purchase Successful! Voucher added to your inventory.");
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
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={styles.fullOverlay}
    >
      <motion.div 
        initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }}
        style={styles.detailModal}
      >
        <div style={styles.radialGlow} />
        
        <button style={styles.closeCircle} onClick={onClose}>
          <X size={16} color="white" strokeWidth={4} />
        </button>

        <div style={styles.detailBody}>
          <h2 style={{ ...styles.headerText, color: selectedType.color }}>
            {selectedType.name} Pack
          </h2>
          
          <motion.img 
            key={selectedType.img}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.2 }}
            transition={{ type: "spring", stiffness: 300 }}
            src={selectedType.img} 
            style={styles.bigHeroImg} 
          />

          <div style={styles.detailInfoContainer}>
             <VoucherDropdown 
                selected={selectedType} 
                onChange={onTypeChange} 
                voucherTypes={voucherTypes} 
                styles={styles} 
             />

             <div style={styles.detailMath}>
                <span style={styles.detailAmountText}>{qty} Vouchers</span>
                <span style={{color: '#777'}}>at</span>
                <span style={{color: selectedType.color, fontWeight: 'bold'}}>
                  {pack.price?.currency === "INR" ? "₹" : "$"}{unitPrice} each
                </span>
             </div>

             <div style={styles.detailTotalBlock}>
                <span style={styles.detailTotalLabel}>TOTAL PRICE</span>
                <span style={styles.detailTotalVal}>
                  {pack.price?.currency === "INR" ? "₹" : "$"}{totalAmount}
                </span>
             </div>
          </div>

          <button 
            style={{
              ...styles.detailBuyBtn,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }} 
            onClick={handleConfirmPurchase}
            disabled={loading}
          >
            {loading ? "PROCESSING..." : "CONFIRM PURCHASE"}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}