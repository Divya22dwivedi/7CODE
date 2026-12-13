import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown } from "lucide-react";
import axiosClient from "../../utils/axiosClient";

/* --- DROPDOWN COMPONENT (Identical to VoucherDetail) --- */
function VoucherDropdown({ selected, onChange, voucherTypes, styles }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropRef = useRef(null);

  useEffect(() => {
    const clickOut = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setIsOpen(false); };
    window.addEventListener("mousedown", clickOut);
    return () => window.removeEventListener("mousedown", clickOut);
  }, []);

  return (
    <div ref={dropRef} style={{ position: "relative", width: "100%" }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          ...styles.dropdown, 
          borderColor: selected.color, 
          color: selected.color,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer'
        }}
      >
        <span>{selected.name}</span>
        <ChevronDown size={14} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "0.2s" }} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -5 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -5 }}
            style={{ 
              ...styles.menu, 
              position: "absolute", 
              width: '100%', 
              top: '110%', 
              zIndex: 100 
            }}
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

export default function BundleDetailOverlay({ bundle, selectedVoucher, onTypeChange, onClose, voucherTypes, styles }) {
  const [loading, setLoading] = useState(false);

  // Dynamic values supporting both MongoDB backend objects and static fallback properties
  const contents = bundle.bundleContents || {};
  const coinVal = contents.coins || bundle.coins || "Mega";
  const voucherCount = contents.vouchers?.[selectedVoucher.name.toLowerCase()] || bundle.vouchers || 10;
  
  const coinCost = bundle.coinPrice || bundle.price?.amount || 99;
  const unitVoucherPrice = selectedVoucher.price || 10;
  const totalPrice = coinCost + (voucherCount * unitVoucherPrice);

  // --- HANDLE PURCHASE API CALL ---
  const handleConfirmPurchase = async () => {
    if (!bundle._id) {
      alert("Invalid bundle reference ID.");
      return;
    }

    setLoading(true);
    try {
      const res = await axiosClient.post("/shop/purchase", {
        itemId: bundle._id,
        quantity: 1,
        selectedVoucherType: selectedVoucher.name.toLowerCase()
      });

      if (res.data && res.data.success) {
        alert("Bundle Secured! Items added to your inventory.");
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
        <div style={{ ...styles.radialGlow, background: `radial-gradient(circle, ${selectedVoucher.color}22 0%, rgba(0,0,0,0) 70%)` }} />
        
        <button style={styles.closeCircle} onClick={onClose}>
          <X size={16} color="white" strokeWidth={4} />
        </button>

        <div style={styles.detailBody}>
          <h2 style={{ ...styles.headerText, color: "#fff" }}>Confirm Bundle</h2>
          
          <motion.img 
            key={selectedVoucher.img}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            whileHover={{ scale: 1.1 }}
            src={selectedVoucher.img} 
            style={styles.bigHeroImg} 
          />

          <div style={styles.detailInfoContainer}>
             <VoucherDropdown 
                selected={selectedVoucher} 
                onChange={onTypeChange} 
                voucherTypes={voucherTypes} 
                styles={styles} 
             />

             <div style={{ ...styles.detailMath, width: '100%', marginTop: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ color: '#aaa' }}>Pool Coins</span>
                    <span style={{ color: '#ffe066', fontWeight: '900' }}>{coinVal} 🪙</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: '#aaa' }}>{selectedVoucher.name} Vouchers</span>
                    <span style={{ color: selectedVoucher.color, fontWeight: '900' }}>x{voucherCount} 🎟️</span>
                </div>
             </div>

             <div style={styles.detailTotalBlock}>
                <span style={styles.detailTotalLabel}>TOTAL BUNDLE COST</span>
                <span style={styles.detailTotalVal}>
                  {bundle.price?.currency === "INR" || !bundle.price ? "₹" : "$"}{totalPrice}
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