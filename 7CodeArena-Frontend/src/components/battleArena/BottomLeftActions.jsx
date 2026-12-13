import { Settings, Users, ArrowLeft } from "lucide-react";
import { useGame } from "../../context/GameContext";

export default function BottomLeftActions() {
  // Pull chatOpen from context (Make sure to add [chatOpen] to your GameContext)
  const { screen, navigate, openOverlay } = useGame();

  const isDashboard = screen === "DASHBOARD";



  const containerStyle = {
    position: "absolute",
    left: "24px",
    bottom: "24px",
    display: "flex",
    gap: "16px",
    zIndex: 10,
    // Add a transition so it doesn't just pop out
    transition: "opacity 0.2s ease", 
  };

  const baseButtonStyle = {
    width: "48px",
    height: "48px",
    borderRadius: "8px",
    border: "none",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",

    transition: "transform 0.15s ease, box-shadow 0.15s ease",
  };

  const darkButtonStyle = {
    ...baseButtonStyle,
    background: "rgba(0, 0, 0, 0.6)",
    color: "#ffffff",
  };

  const yellowButtonStyle = {
    ...baseButtonStyle,
    background: "#facc15",
    color: "#000000",
  };

  const hoverIn = (e) => {
    e.currentTarget.style.transform = "scale(1.05)";
    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
  };

  const hoverOut = (e) => {
    e.currentTarget.style.transform = "scale(1)";
    e.currentTarget.style.boxShadow = "none";
  };

  return (
    <div style={containerStyle}>
      {/* BACK OR SETTINGS */}
      {!isDashboard ? (
        <button
          style={darkButtonStyle}
          onMouseEnter={hoverIn}
          onMouseLeave={hoverOut}
          onClick={() => navigate("DASHBOARD", "up")}
        >
          <ArrowLeft size={22} />
        </button>
      ) : (
        <button
          style={darkButtonStyle}
          onMouseEnter={hoverIn}
          onMouseLeave={hoverOut}
          onClick={() => openOverlay("SETTINGS")}
        >
          <Settings size={22} />
        </button>
      )}

      {/* USERS / FRIENDS */}
      <button
        style={yellowButtonStyle}
        onMouseEnter={hoverIn}
        onMouseLeave={hoverOut}
        onClick={() => openOverlay("FRIENDS")}
      >
        <Users size={22} />
      </button>
    </div>
  );
}