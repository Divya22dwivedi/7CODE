import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Download, Share2, X, Globe, Trophy, Linkedin, MessageCircle } from 'lucide-react';

export default function AchievementShareCard({ achievement, milestone, onClose }) {
  const cardRef = useRef(null);
  const [sharing, setSharing] = useState(false);

  // 📥 Download Image Function (Reusable)
  const handleDownload = async () => {
    if (cardRef.current) {
      try {
        const dataUrl = await toPng(cardRef.current, { cacheBust: true, quality: 0.95, skipAutoScale: true, pixelRatio: 2 });
        const link = document.createElement('a');
        link.download = `${achievement.title.replace(/\s+/g, '_')}_Tier_${milestone.tier}.png`;
        link.href = dataUrl;
        link.click();
        return dataUrl;
      } catch (err) {
        console.error('Failed to download image', err);
        alert('Could not download image.');
        return null;
      }
    }
  };

  // 🔗 Native Web Share API Function (Best for Mobile with Image support)
  const handleShare = async () => {
    if (cardRef.current) {
      try {
        setSharing(true);
        const dataUrl = await toPng(cardRef.current, { cacheBust: true, quality: 0.95, skipAutoScale: true, pixelRatio: 2 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'achievement.png', { type: 'png' });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'My Achievement on 7CodeArena',
            text: `I just unlocked "${achievement.title}" Achievement on 7CodeArena! 🚀`,
            files: [file],
          });
        } else {
          alert('Sharing files is not supported on this browser. Try downloading instead.');
        }
      } catch (err) {
        console.error('Sharing failed', err);
      } finally {
        setSharing(false);
      }
    }
  };

  // 💼 LinkedIn Share Link + Auto Download Image for easy attachment
  const handleLinkedInShare = async () => {
    // 1. Automatically download the card image so user can attach it manually on LinkedIn
    await handleDownload();

    // 2. Open LinkedIn share feed with pre-filled text & link
    const text = encodeURIComponent(
      `I just unlocked "${achievement.title}" Achievement on 7CodeArena! 🚀\n\nCheck it out and join the 7CodeArena...\n\n#7CodeArena #Coding #Achievement #Developer`
    );
    window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${text}`, '_blank');
    
    // 3. Notify user
    setTimeout(() => {
      alert("💡 Your achievement card has been downloaded! You can now upload it to your LinkedIn post.");
    }, 1000);
  };

  // 💚 WhatsApp Share Link + Auto Download Image for easy attachment
  const handleWhatsAppShare = async () => {
    // 1. Agar mobile par Native Share (File support ke sath) available hai, toh direct image + text share karo
    if (navigator.canShare && cardRef.current) {
      try {
        const dataUrl = await toPng(cardRef.current, { cacheBust: true, quality: 0.95, skipAutoScale: true, pixelRatio: 2 });
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], 'achievement.png', { type: 'image/png' });

        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'My Achievement on 7CodeArena',
            text: `I just unlocked "${achievement.title}" Achievement on 7CodeArena! 🚀 Check it out: https://www.7codearena.com`,
            files: [file],
          });
          return;
        }
      } catch (err) {
        console.log("Native share fallback to web link", err);
      }
    }

    // 2. Desktop ya non-supporting browsers ke liye: Image download karo + WhatsApp web/api open karo
    await handleDownload();

    const text = encodeURIComponent(
      `I just unlocked "${achievement.title}" Achievement on 7CodeArena! 🚀 Check it out: https://www.7codearena.com`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');

    // 3. User ko guide karne ke liye notification
    setTimeout(() => {
      alert("💡 Achievement card downloaded! You can now attach the downloaded image in your WhatsApp chat.");
    }, 1000);
  };

  const fireCount = milestone.tier || 1;

  return (
    <div style={styles.overlay}>
      <div style={styles.modalContent}>
        
        {/* Close Button (Red) */}
        <button style={styles.closeBtn} onClick={onClose}>
          <X size={18} color="#fff" />
        </button>

        <h3 style={styles.modalTitle}>Achievement Unlocked! 🎉</h3>

        {/* --- DOWNLOADABLE / SHAREABLE CARD CONTAINER --- */}
        <div ref={cardRef} style={styles.cardWrapper}>
          
          {/* Top Branding with logo.png */}
          <div style={styles.brandHeader}>
            <div style={styles.logoWrapper}>
              <img 
                src="/7CodeArenaLogo.webp" 
                alt="7CodeArena" 
                crossOrigin="anonymous" 
                style={styles.logoImg} 
                onError={(e) => { e.target.style.display = 'none'; }} 
              />
              <span style={styles.logoText}>7CodeArena</span>
            </div>
            <span style={styles.cardBadge}>ACHIEVEMENT</span>
          </div>

          {/* Achievement Badge / Icon (200px size) */}
          <div style={styles.badgeContainer}>
            {achievement.image ? (
              <img 
                src={achievement.image} 
                alt={achievement.title} 
                crossOrigin="anonymous" 
                style={styles.badgeImg} 
              />
            ) : (
              <div style={styles.fallbackIcon}><Trophy size={60} color="#facc15" /></div>
            )}
          </div>

          {/* Title & Description */}
          <div style={styles.textSection}>
            <h2 style={styles.cardTitle}>{achievement.title}</h2>
            <p style={styles.cardDesc}>{achievement.description}</p>
          </div>

          {/* Fires & Milestone Info */}
          <div style={styles.firesRow}>
            {Array.from({ length: fireCount }).map((_, i) => (
              <span key={i} style={{ fontSize: "18px" }}>🔥</span>
            ))}
          </div>

          {/* Footer Branding with Globe Icon */}
          <div style={styles.cardFooter}>
            <span style={styles.footerDomain}>
              <Globe size={12} style={{ verticalAlign: "middle", marginRight: "4px" }} />
              www.7codearena.com
            </span>
          </div>
        </div>

        {/* --- ACTION BUTTONS (Icons Only / Multi-platform) --- */}
        <div style={styles.actions}>
          {/* Download Icon Button */}
          <button style={{ ...styles.iconBtn, background: "#2563eb" }} onClick={handleDownload} title="Download Card">
            <Download size={18} />
          </button>

          {/* LinkedIn Share Icon */}
          <button style={{ ...styles.iconBtn, background: "#0a66c2" }} onClick={handleLinkedInShare} title="Share on LinkedIn">
            <Linkedin size={18} />
          </button>

          {/* WhatsApp Share Icon */}
          <button style={{ ...styles.iconBtn, background: "#16a34a" }} onClick={handleWhatsAppShare} title="Share on WhatsApp">
            <MessageCircle size={18} />
          </button>

          {/* Native Mobile Share Icon */}
          <button style={{ ...styles.iconBtn, background: "#7c3aed" }} onClick={handleShare} disabled={sharing} title="More Share Options">
            <Share2 size={18} />
          </button>
        </div>

      </div>
    </div>
  );
}

/* ---------------- STYLES ---------------- */
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0, 0, 0, 0.8)",
    zIndex: 2000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
  },

  modalContent: {
    background: "#1a1e25",
    border: "2px solid #334155",
    borderRadius: 16,
    padding: "16px",
    width: "100%",
    maxWidth: "380px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    position: "relative",
  },

  closeBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    background: "#dc2626",
    border: "none",
    borderRadius: "50%",
    width: 28,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },

  modalTitle: {
    color: "#facc15",
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 12,
  },

  cardWrapper: {
    width: "100%",
    background: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)",
    border: "2px solid #7c3aed",
    borderRadius: 12,
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    boxShadow: "0 10px 25px -5px rgba(124, 58, 237, 0.4)",
    color: "#fff",
    boxSizing: "border-box",
  },

  brandHeader: {
    width: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "4px",
  },

  logoWrapper: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },

  logoImg: {
    width: "20px",
    height: "20px",
    objectFit: "contain",
  },

  logoText: {
    fontWeight: "bold",
    fontSize: "13px",
    color: "#fff",
    letterSpacing: "0.5px",
  },

  cardBadge: {
    fontSize: "8px",
    background: "#7c3aed",
    color: "#fff",
    padding: "2px 6px",
    borderRadius: "4px",
    fontWeight: "bold",
    letterSpacing: "1px",
  },

  badgeContainer: {
    margin: "2px 0",
  },

  badgeImg: {
    width: "200px",
    height: "200px",
    objectFit: "contain",
  },

  fallbackIcon: {
    margin: "10px 0",
  },

  textSection: {
    margin: "2px 0",
  },

  cardTitle: {
    fontSize: "16px",
    fontWeight: "bold",
    marginBottom: "2px",
    color: "#fff",
  },

  cardDesc: {
    fontSize: "11px",
    color: "#94a3b8",
    lineHeight: 1.3,
  },

  firesRow: {
    display: "flex",
    gap: "3px",
    margin: "4px 0",
  },

  cardFooter: {
    width: "100%",
    borderTop: "1px solid rgba(255, 255, 255, 0.1)",
    paddingTop: "6px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "10px",
    color: "#94a3b8",
  },

  footerDomain: {
    fontWeight: "500",
    display: "flex",
    alignItems: "center",
  },

  actions: {
    display: "flex",
    gap: 12,
    marginTop: 14,
    width: "100%",
    justifyContent: "center",
  },

    iconBtn: {
    border: "none",
    borderRadius: "50%",
    width: 42,
    height: 42,
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
    transition: "transform 0.2s ease",
  },
};