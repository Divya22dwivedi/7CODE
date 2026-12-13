import React, { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";

export default function VideoAdPlayer({ onComplete, onClose }) {
  const [canClose, setCanClose] = useState(false);
  const videoRef = useRef(null);

  const handleVideoEnd = () => {
    setCanClose(true);
    onComplete(); // Trigger the reward call to backend
  };

useEffect(() => {
  const playVideo = async () => {
    if (videoRef.current) {
      try {
        videoRef.current.muted = true; // Ensure it's muted
        await videoRef.current.play();
      } catch (err) {
        console.error("Manual play trigger failed:", err);
      }
    }
  };
  playVideo();
}, []);

  return (
    <div style={styles.overlay}>
      <div style={styles.adContainer}>
        {!canClose && <div style={styles.timerBadge}>Ad Playing...</div>}
        
        {canClose && (
          <button style={styles.closeBtn} onClick={onClose}>
            <X size={20} color="white" />
          </button>
        )}

        <video 
          ref={videoRef}
          src="https://www.w3schools.com/html/mov_bbb.mp4" // Path to your ad video
          autoPlay 
          muted
          playsInline
          onEnded={handleVideoEnd}
          style={styles.videoPlayer}
        />
        
        {canClose && (
          <div style={styles.successMsg}>
            Reward Earned! +100 Coins
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
    backgroundColor: "rgba(0,0,0,0.95)", zIndex: 3000,
    display: "flex", justifyContent: "center", alignItems: "center"
  },
  adContainer: { position: "relative", width: "80%", maxWidth: "800px" },
  videoPlayer: { width: "100%", borderRadius: "8px", boxShadow: "0 0 30px rgba(0,0,0,0.5)" },
  closeBtn: {
    position: "absolute", top: -40, right: 0, background: "red", 
    border: "none", borderRadius: "50%", cursor: "pointer", padding: "5px"
  },
  timerBadge: {
    position: "absolute", top: 10, left: 10, background: "rgba(0,0,0,0.6)",
    color: "#fff", padding: "5px 12px", borderRadius: "20px", fontSize: "12px"
  },
  successMsg: {
    textAlign: "center", color: "#facc15", fontWeight: "bold", marginTop: "15px", fontSize: "20px"
  }
};