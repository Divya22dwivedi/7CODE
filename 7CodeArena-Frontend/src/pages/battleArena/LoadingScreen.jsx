import { useEffect, useState } from "react";
import LiveFeed from "../../components/battleArena/LiveFeed";


export default function GameLoadingScreen({
  assetsLoaded,
  socketConnected,
  onFinish
}) {
  const [stage, setStage] = useState("LOADING");
  const [stageStartTime, setStageStartTime] = useState(Date.now());
  const isFullyReady = assetsLoaded && socketConnected;

  const MIN_STAGE_TIME = 4000;

  // Move 
  // → CONNECTING
  useEffect(() => {
    if (stage !== "LOADING") return;

    const check = setInterval(() => {
      const elapsed = Date.now() - stageStartTime;

      if (assetsLoaded && elapsed >= MIN_STAGE_TIME) {
        setStage("CONNECTING");
        setStageStartTime(Date.now());
      }
    }, 100);

    return () => clearInterval(check);
  }, [assetsLoaded, stage, stageStartTime]);

  // Move CONNECTING → GAME
  useEffect(() => {
    if (stage !== "CONNECTING") return;

    const check = setInterval(() => {
      const elapsed = Date.now() - stageStartTime;

      if (isFullyReady && elapsed >= MIN_STAGE_TIME) {
        onFinish?.();
      }
    }, 100);

    return () => clearInterval(check);
  }, [socketConnected, stage, stageStartTime, onFinish]);

  return (
    <div style={styles.container}>
      <div style={styles.bgImage} />
      <div style={styles.bgVignette} />
      <div style={styles.bgGlow} />

            <LiveFeed />


      <div style={styles.bottomArea}>
        {stage === "LOADING" ? (
          <>
            <div style={styles.progressBarContainer}>
              <div style={styles.progressBarFill} />
            </div>
            <span style={styles.statusText}>Loading...</span>
          </>
        ) : (
          <>
            <div className="spinner" />
            <span style={styles.statusText}>Connecting</span>

            <div style={styles.tipBar}>
              Tip: Master your code to win battles faster!
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes fillProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .spinner {
          width: 28px;
          height: 28px;
          border: 3px solid rgba(255,255,255,0.3);
          border-top-color: #ffffff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 10px;
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#000",
    color: "#fff",
    fontFamily: "Arial, sans-serif",
  },

  bgImage: {
    position: "absolute",
    inset: 0,
    backgroundImage: "url('/arena-overlay2.webp')",
    backgroundSize: "100% 100%",
    backgroundRepeat: "no-repeat",
    zIndex: 0,
  },

  bgVignette: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.85) 100%)",
    zIndex: 1,
  },

  bgGlow: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at center, rgba(255,180,80,0.25), transparent 60%)",
    zIndex: 2,
    pointerEvents: "none",
  },

  bottomArea: {
    position: "absolute",
    bottom: "60px",
    left: "50%",
    transform: "translateX(-50%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "10px",
    zIndex: 5,
  },

  progressBarContainer: {
    width: "260px",
    height: "10px",
    background: "rgba(255,255,255,0.15)",
    borderRadius: "6px",
    overflow: "hidden",
  },

  progressBarFill: {
    height: "100%",
    background: "linear-gradient(to right, #2fa4ff, #0077e6)",
    animation: "fillProgress 4s ease-out forwards",
  },

  statusText: {
    fontSize: "15px",
    fontWeight: "600",
    letterSpacing: "0.5px",
    opacity: 0.9,
  },

  tipBar: {
    marginTop: "15px",
    background: "rgba(0,0,0,0.6)",
    padding: "8px 20px",
    borderRadius: "20px",
    fontSize: "13px",
    border: "1px solid rgba(255,255,255,0.1)",
  },
};