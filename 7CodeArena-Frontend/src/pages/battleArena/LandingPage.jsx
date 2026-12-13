import { useGame } from "../../context/GameContext";
import { useState } from "react";
import { useNavigate as useRRNavigate, useLocation } from "react-router"; // Alias to avoid conflict with game navigate
import LiveFeed from "../../components/battleArena/LiveFeed";

export default function LandingPage() {
  const { navigate } = useGame();
  const rrNavigate = useRRNavigate(); // React Router navigation
  const location = useLocation();
const [hover, setHover] = useState(false);


  const handleLoginClick = () => {
    // 1. Open the Login Overlay via React Router
    // This uses your backgroundLocation pattern
    rrNavigate(`/accounts/login?redirectTo=/game`, {
      state: { backgroundLocation: location }
    })
  }

  
  

  return (
    <div style={styles.container}>
      {/* BACKGROUND */}
      <div style={styles.bgImage} />
      <div style={styles.bgVignette} />
      <div style={styles.bgGlow} />

      <LiveFeed />

      {/* CENTER CONTENT */}
      <div style={styles.centerBox}>

<button className="font-noto"
  style={styles.loginBtn}
  onClick={handleLoginClick}
  onMouseEnter={() => setHover(true)}
  onMouseLeave={() => setHover(false)}
>
  <span
    style={{
      display: "inline-block",
      transition: "transform 0.2s ease",
      transform: hover ? "scale(1.15)" : "scale(1)"
    }}
  >
    Login with Account
  </span>
</button>

        {/*

        <button
          style={styles.guestBtn}
          onClick={() => navigate("DASHBOARD", "up")}
        >
          Play as Guest
        </button>

        */}
      </div>
    </div>
  );
}


const styles = {
  /* MAIN WRAPPER */
  container: {
    width: "100%",
    height: "100%",
    position: "relative",
    overflow: "hidden",
    backgroundColor: "#000",
  },

  /* BACKGROUND IMAGE */
  bgImage: {
    position: "absolute",
    inset: 0,
    backgroundImage: "url('/arena-overlay2.webp')",
    backgroundSize: "100% 100%",
    backgroundRepeat: "no-repeat",
    zIndex: 0,
  },

  /* DARK EDGES */
  bgVignette: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at center, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 100%)",
    zIndex: 1,
  },

  /* CENTER GLOW */
  bgGlow: {
    position: "absolute",
    inset: 0,
    background:
      "radial-gradient(circle at center, rgba(255,180,80,0.25), transparent 60%)",
    zIndex: 2,
    pointerEvents: "none",
  },

  /* ===============================
     BUTTON CONTAINER
     =============================== */
  centerBox: {
    position: "absolute",
    top: "65%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    zIndex: 5,
    alignItems: "center",
  },

  /* ===============================
     LOGIN BUTTON (BLUE)
     =============================== */
loginBtn: {
  width: "260px",
  height: "54px",
  background: "linear-gradient(#2fa4ff, #0077e6)",
  border: "none",
  borderRadius: "10px",
  color: "#fff",
  fontSize: "18px",
  fontWeight: "600",
  cursor: "pointer",
  boxShadow: "0 6px 0 #005bb5, 0 10px 20px rgba(0,0,0,0.4)",
  overflow: "hidden"
},

  /* ===============================
     GUEST BUTTON (ORANGE)
     =============================== */
  guestBtn: {
    width: "260px",
    height: "54px",
    background: "linear-gradient(#ffb347, #ff7a00)",
    border: "none",
    borderRadius: "10px",
    color: "#fff",
    fontSize: "18px",
    fontWeight: "600",
    cursor: "pointer",
    boxShadow: "0 6px 0 #cc5f00, 0 10px 20px rgba(0,0,0,0.4)",
  },
};
