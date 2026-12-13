import React, { useState } from "react";
import { Lock, Info } from "lucide-react";

export function UniversalGameCard({ item, mode, playerLevel, currentStage, totalStages, positionProps, onSelectCenter }) {
  const [hovered, setHovered] = useState(false);
  const { position, baseCardStyle } = positionProps;
  const isLocked = playerLevel < (item.levelRequired || 1);

  const cardBackgroundStyle = item.bgImage 
    ? { backgroundImage: `url(${item.bgImage})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { background: item.bg || "#1e293b" };

  const rawTitle = item.name || "Match Stage";
  const titleWords = rawTitle.split(" ");
  const firstLine = titleWords[0];
  const secondLine = titleWords.slice(1).join(" ");

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => !isLocked && position === "center" && onSelectCenter?.(item)}
      style={{
        ...baseCardStyle,
        ...cardBackgroundStyle,
        ...cardStyles.glassContainer,
        display: "flex",
        flexDirection: "column", // Ensures layout flows naturally
        cursor: isLocked ? "default" : "pointer",
        overflow: "hidden",
      }}
    >
      {/* HEADER ROW */}
      <div style={cardStyles.topSection}>
        {item.nameImage ? (
          <img src={item.nameImage} alt={item.name} style={cardStyles.nameImageStyle} />
        ) : (
        <div style={cardStyles.titleWrapper}>
          <div style={cardStyles.titleLine1}>{firstLine}</div>
          {secondLine && <div style={cardStyles.titleLine2}>{secondLine}</div>}
        </div>
        )}

        <div style={cardStyles.stageBadge}>
    {mode === "tournament" ? `Bracket: ${item.bracketSize || "8P"}` : `Stage: ${currentStage}/${totalStages}`}
  </div>

        <div style={cardStyles.emblemSection}>
          
          <img src={item.emblemIcon || "/emblems/RookieEmblem.webp"} alt="badge" style={cardStyles.emblemImage} />
          <div style={cardStyles.emblemTextBox}>
            <div style={cardStyles.emblemTitle}>{mode === "tournament" ? "CHAMPIONSHIP" : "GET AN EMBLEM!"}</div>
            <div style={cardStyles.emblemWins}>{mode === "tournament" ? `${item.joinedCount || 0} Registered` : `${item.winsRequired || "0/10"} Wins`}</div>
          </div>
        </div>
      </div>

      {/* MID REWARD BLOCK */}
      <div style={{ ...cardStyles.prizeSection, transform: hovered && !isLocked && position === "center" ? "scale(1.04)" : "scale(1)" }}>
        <span style={cardStyles.prizeText}>{mode === "tournament" ? `Grand: ${item.prize}` : `Prize: ${item.prize}`}</span>
        <img src="/coinImage2.webp" alt="gold coin" style={cardStyles.coinImage} />
      </div>

      {/* FOOTER - Changed to 'marginTop: auto' to prevent overlap */}
      <div style={cardStyles.bottomSection}>
        <div style={cardStyles.statusMetric}>{mode === "tournament" ? `Starts: ${item.startTime || "Soon"}` : `Players Online: ${item.onlinePlayers || 0}`}</div>
        <div style={cardStyles.dividerLine} />
        <div style={cardStyles.entryFeeBox}> 
          <span>Entry Fee: {item.entryFee ?? 0}</span> 
          <img src="/coinImage2.webp" alt="gold coin" style={cardStyles.coinImageSmall} /> 
        </div>
        <div style={cardStyles.dividerLine} />
        <div style={cardStyles.standardBox}>Standard </div>
      </div>

      <button style={cardStyles.infoBtn} onClick={(e) => e.stopPropagation()}><Info size={18} /></button>

      {isLocked && (
        <div style={cardStyles.lockOverlay}>
          <Lock size={46} color="#ef4444" />
          <div style={{ marginTop: 10, fontSize: 16 }}>Requires Level {item.levelRequired}</div>
        </div>
      )}
    </div>
  );
}

const cardStyles = {
  glassContainer: {
    backdropFilter: "blur(12px)",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    border: "1px solid rgba(255, 255, 255, 0.15)",
    boxShadow: "0 8px 32px 0 rgba(0, 0, 0, 0.4)",
  },
  nameImageStyle: {
    maxHeight: "400px",
    maxWidth: "230px",
    marginTop: "-12px",
    marginLeft: "-20px"
  },
  stageBadge: {
    position: "absolute",
    top: "-5px", // Adjust to match your padding
    right: "1px",
    fontSize: 12,
    fontWeight: 800,
    color: "#fbbf24",
    background: "rgba(0,0,0,0.3)",
    padding: "4px 10px",
    borderRadius: "8px",
    zIndex: 5
  },
  topSection: { width: "100%", display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "auto" },
  titleWrapper: { width: 160, display: "flex", flexDirection: "column" },
  titleLine1: { fontSize: 32, fontWeight: 900, textTransform: "uppercase", lineHeight: "30px" },
  titleLine2: { fontSize: 32, fontWeight: 900, textTransform: "uppercase", lineHeight: "34px", color: "#e2e8f0" },
  emblemSection: { display: "flex", flexDirection: "column", alignItems: "center", marginTop: "7px", marginRight: "-20px" },
  emblemImage: { width: 100, height: 90, objectFit: "contain" },
  emblemTextBox: { background: "rgba(0,0,0,0.2)", borderRadius: 6, padding: "3px 8px", textAlign: "center" },
  emblemTitle: { fontSize: 9, fontWeight: 800, color: "#fbbf24" },
  emblemWins: { fontSize: 10, fontWeight: 700, color: "#ffffff", textShadow: "0px 2px 4px rgba(0, 0, 0, 0.8), 0px 0px 8px rgba(0, 0, 0, 0.5)" },
  prizeSection: { margin: "4px 0", width: "100%", height: "100%", borderRadius: 12, background: "rgba(0,0,0,0.2)", display: "flex", alignItems: "center", justifyContent: "center" },
  prizeText: { fontSize: 35, fontWeight: 900, textShadow: "0px 2px 4px rgba(0, 0, 0, 0.8), 0px 0px 8px rgba(0, 0, 0, 0.5)" },
  coinImage: { width: 65, height: 65, objectFit: "contain", marginLeft: 1 },
  // Using marginTop: 'auto' instead of absolute prevents overlap
  bottomSection: { marginTop: "auto", width: "98%", textAlign: "center", paddingBottom: "10px" },
  statusMetric: { fontSize: 16, fontWeight: 700, textShadow: "0px 2px 4px rgba(0, 0, 0, 0.8), 0px 0px 8px rgba(0, 0, 0, 0.5)" },
  dividerLine: { height: 1, background: "rgba(255,255,255,0.15)", margin: "1px 20px" },
  entryFeeBox: { 
    fontSize: 20, 
    fontWeight: 900, 
    display: "flex",       // Added
    alignItems: "center",  // Added
    justifyContent: "center", // Added to center them together
    gap: "1px"    ,         // Adds spacing between text and icon
marginLeft: "5px",
textShadow: "0px 2px 4px rgba(0, 0, 0, 0.8), 0px 0px 8px rgba(0, 0, 0, 0.5)"
  },
  coinImageSmall: { 
    width: 40,             // Smaller size for the footer
    height: 40, 
    objectFit: "contain" 
  },
  standardBox: { fontSize: 16, fontWeight: 900, textShadow: "0px 2px 4px rgba(0, 0, 0, 0.8), 0px 0px 8px rgba(0, 0, 0, 0.5)" },
  infoBtn: { position: "absolute", bottom: 12, right: 12, background: "rgb(59, 124, 177)", boxShadow: "0 0 10px rgba(7, 143, 255, 0.5)", border: "none", color: "#94a3b8", cursor: "pointer", padding: "6px", borderRadius: "6px" },
  lockOverlay: { position: "absolute", inset: 0, background: "rgba(15, 23, 42, 0.8)", backdropFilter: "blur(10px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", zIndex: 10 },
};