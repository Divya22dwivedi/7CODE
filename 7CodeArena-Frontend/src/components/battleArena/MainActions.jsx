import { ChevronLeft, ChevronRight, MessageCircle, Gift } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useGame } from "../../context/GameContext";
import axiosClient from "../../utils/axiosClient";

export default function MainActions() {
  const scrollRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const [actions, setActions] = useState([]);
  const [loading, setLoading] = useState(true);

  const { chatOpen, setChatOpen, navigate, openOverlay } = useGame();

  useEffect(() => {
    const fetchActions = async () => {
      try {
        const res = await axiosClient.get("/action/getallaction");
        setActions(res.data);
      } catch (err) {
        console.error("Failed to load actions", err);
      } finally {
        setLoading(false);
      }
    };

    fetchActions();
  }, []);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;

    const scrollLeft = Math.round(el.scrollLeft);

    const maxScrollLeft = Math.round(
      el.scrollWidth - el.clientWidth
    );

    setCanScrollLeft(scrollLeft > 5);

    setCanScrollRight(
      scrollLeft < maxScrollLeft - 5
    );
  };

  useEffect(() => {
    checkScroll();

    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [actions, loading]);

  const scroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;

    const cardsRow = el.querySelector(".actions-row");

    const cards = Array.from(
      el.querySelectorAll(".action-card")
    );

    el.style.transform =
      direction > 0
        ? "translateX(-8px)"
        : "translateX(8px)";

    el.style.transition =
      "transform 0.18s ease";

    if (cardsRow) {
      cardsRow.style.transform =
        direction > 0
          ? "perspective(1200px) rotateY(-8deg) scale(0.98)"
          : "perspective(1200px) rotateY(8deg) scale(0.98)";

      cardsRow.style.transition =
        "transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)";
    }

    cards.forEach((card, index) => {
      const offset = index * 45;

      setTimeout(() => {
        card.style.transform =
          direction > 0
            ? "translateY(-10px) rotate(-4deg) scale(0.96)"
            : "translateY(-10px) rotate(4deg) scale(0.96)";

        card.style.transition =
          "transform 0.25s cubic-bezier(0.22,1,0.36,1)";
      }, offset);

      setTimeout(() => {
        card.style.transform =
          "translateY(0px) rotate(0deg) scale(1)";
      }, 240 + offset);
    });

    setTimeout(() => {
      el.style.transform = "translateX(0)";

      if (cardsRow) {
        cardsRow.style.transform =
          "perspective(1200px) rotateY(0deg) scale(1)";
      }
    }, 240);

    el.scrollBy({
      left: direction * 257,
      behavior: "smooth",
    });

    let frame = 0;

    const syncScrollState = () => {
      checkScroll();

      frame++;

      if (frame < 40) {
        requestAnimationFrame(syncScrollState);
      }
    };

    requestAnimationFrame(syncScrollState);
  };

  const handleAction = (item) => {
    if (item.actionType === "NAVIGATE") {
      navigate(item.payload);
    } else if (item.actionType === "OVERLAY") {
      openOverlay(item.payload);
    }
  };

  return (
    <div style={styles.wrapper}>
      {!chatOpen && (
        <button
          style={styles.chatToggleBtn}
          onClick={() => setChatOpen(true)}
        >
          <div style={styles.bubbleContent}>
            <MessageCircle
              size={22}
              color="#5d3a1a"
              fill="#fff"
            />

            <div style={styles.rightArrowCircle}>
              <ChevronRight
                size={18}
                strokeWidth={3}
              />
            </div>
          </div>
        </button>
      )}

            {/* NEW: 7CodeArena Gifts Icon */}
      <button 
    style={styles.giftBtnTopRight} 
    onClick={() => openOverlay("FREEREWARD")}
  >
    <Gift size={35} color="#facc15" />
  </button>

      <div style={styles.row}>
        <div style={styles.chevronZone}>
          {canScrollLeft && !loading && (
            <ChevronLeft
              size={80}
              color="#22c55e"
              onClick={() => scroll(-1)}
              style={{ cursor: "pointer" }}
            />
          )}
        </div>

        <div ref={scrollRef} style={styles.scrollBox}>
          <div
            className="actions-row"
            style={styles.actions}
          >
            {loading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <ActionShimmer key={i} />
                ))
              : actions.map((btn) => (
                  <ActionButton
                    key={btn._id}
                    color={btn.color}
                    text={btn.title}
                    onClick={() => handleAction(btn)}
                  />
                ))}
          </div>
        </div>

        

        <div style={styles.chevronZone}>
          {canScrollRight && !loading && (
            <ChevronRight
              size={80}
              color="#22c55e"
              onClick={() => scroll(1)}
              style={{ cursor: "pointer" }}
            />
          )}
        </div>

        

      </div>

  

    </div>
  );
}

function ActionButton({ color, text, onClick }) {
  const parts = text.split(" ");

  const firstLine = parts[0] || "";
  const secondLine = parts.slice(1, 3).join(" ");
  const thirdLine = parts.slice(3).join(" ");

  return (
    <button
      className="action-card"
      onClick={onClick}
      style={{
        ...styles.btnBase,
        background: `linear-gradient(135deg, ${color}, ${color}dd)`,
      }}
      onMouseEnter={(e) => {
        const content =
          e.currentTarget.querySelector(".button-content");

        if (content) {
          content.style.transform = "scale(1.08)";
        }
      }}
      onMouseLeave={(e) => {
        const content =
          e.currentTarget.querySelector(".button-content");

        if (content) {
          content.style.transform = "scale(1)";
        }
      }}
    >
      <div style={styles.topWave}></div>

      <div style={styles.bottomWave}></div>

      <div style={styles.glassShine}></div>

      <div
        className="button-content"
        style={styles.buttonContent}
      >
        <div style={styles.smallTopText}>
          {firstLine}
        </div>

        <div style={styles.buttonTitle}>
          {secondLine}
        </div>

        <div style={styles.buttonSubtitle}>
          {thirdLine}
        </div>
      </div>
    </button>
  );
}

/* =========================
   SHIMMER CARD
========================= */

function ActionShimmer() {
  return (
    <div style={styles.shimmerCard}>
      <div style={styles.shimmerOverlay}></div>

      <div style={styles.shimmerContent}>
        <div
          style={{
            ...styles.shimmerLine,
            width: "45%",
            height: "18px",
          }}
        />

        <div
          style={{
            ...styles.shimmerLine,
            width: "70%",
            height: "24px",
            marginTop: "14px",
          }}
        />

        <div
          style={{
            ...styles.shimmerLine,
            width: "55%",
            height: "14px",
            marginTop: "14px",
          }}
        />
      </div>
    </div>
  );
}

const shimmerAnimation = `
@keyframes shimmerMove {
  0% {
    transform: translateX(-150%);
  }
  100% {
    transform: translateX(250%);
  }
}
`;

if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = shimmerAnimation;

  if (!document.getElementById("shimmer-style")) {
    style.id = "shimmer-style";
    document.head.appendChild(style);
  }
}

const styles = {
  wrapper: {
    width: "100%",
    height: "100%",
    position: "relative",
    zIndex: 20,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },

  row: {
    display: "flex",
    alignItems: "center",
    width: "870px",
    justifyContent: "center",
  },

  chevronZone: {
    width: "60px",
    display: "flex",
    justifyContent: "center",
  },

  scrollBox: {
    overflowX: "auto",
    overflowY: "hidden",
    scrollbarWidth: "none",
    width: "800px",
    transition: "transform 0.18s ease",
  },

  giftBtnTopRight: {
    position: "absolute", // Anchors it relative to the wrapper
    top: "-15px",          // Adjust distance from the top
    right: "0px",        // Adjust distance from the right
    display: "flex",
    flexDirection: "row",
    gap: "6px",
    alignItems: "center",
    justifyContent: "center",
    background: "rgba(0,0,0,0.6)",
    border: "2px solid #facc15",
    borderRadius: "12px",
    padding: "4px 6px",
    cursor: "pointer",
    width: "60px",
    height: "45px",
    zIndex: 40,           // Ensure it stays on top
  },
  
  

  actions: {
    display: "flex",
    gap: "16px",
    whiteSpace: "nowrap",
    alignItems: "center",
    transformStyle: "preserve-3d",
    transition: "transform 0.22s ease",
  },

  btnBase: {
    width: "240px",
    height: "122px",
    flexShrink: 0,
    position: "relative",
    overflow: "hidden",
    border: "none",
    cursor: "pointer",
    color: "white",
    fontWeight: "700",
    borderRadius: "40px 14px 40px 14px",
    boxShadow:
      "0 16px 30px rgba(0,0,0,0.35), inset 0 2px 8px rgba(255,255,255,0.15)",
    transition: "transform 0.2s ease",
  },

  /* =========================
     SHIMMER STYLES
  ========================== */

  shimmerCard: {
    width: "240px",
    height: "122px",
    flexShrink: 0,
    position: "relative",
    overflow: "hidden",
    borderRadius: "40px 14px 40px 14px",
    background:
      "linear-gradient(135deg, #2c2c2c, #3c3c3c)",
    boxShadow:
      "0 16px 30px rgba(0,0,0,0.35)",
  },

  shimmerOverlay: {
    position: "absolute",
    top: 0,
    left: "-120px",
    width: "80px",
    height: "100%",
    background:
      "linear-gradient(to right, transparent, rgba(255,255,255,0.35), transparent)",
    transform: "skewX(-20deg)",
    animation:
      "shimmerMove 1.4s infinite linear",
  },

  shimmerContent: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    zIndex: 2,
  },

  shimmerLine: {
    background: "rgba(255,255,255,0.18)",
    borderRadius: "999px",
  },

  topWave: {
    position: "absolute",
    top: "-18px",
    left: "-10px",
    width: "120%",
    height: "55px",
    background: "rgba(255,255,255,0.15)",
    borderRadius: "0 0 50% 50%",
    transform: "rotate(-2deg)",
    zIndex: 1,
  },

  bottomWave: {
    position: "absolute",
    bottom: "-25px",
    right: "-15px",
    width: "130%",
    height: "60px",
    background: "rgba(0,0,0,0.12)",
    borderRadius: "50% 50% 0 0",
    transform: "rotate(2deg)",
    zIndex: 1,
  },

  glassShine: {
    position: "absolute",
    top: "-40px",
    left: "-30px",
    width: "90px",
    height: "200px",
    background: "rgba(255,255,255,0.14)",
    transform: "rotate(25deg)",
    zIndex: 2,
  },

  buttonContent: {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    zIndex: 3,
    transition: "transform 0.25s ease",
  },

  smallTopText: {
    fontSize: "23px",
    fontWeight: "900",
    letterSpacing: "1px",
    textTransform: "uppercase",
  },

  buttonTitle: {
    fontSize: "25px",
    fontWeight: "900",
    letterSpacing: "1px",
    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
  },

  buttonSubtitle: {
    fontSize: "15px",
    fontWeight: "700",
    opacity: 0.9,
    textShadow: "0 2px 8px rgba(0,0,0,0.3)",
  },

  chatToggleBtn: {
    position: "absolute",
    left: 0,
    top: "35%",
    background: "#ffcc00",
    border: "4px solid #f9b416",
    borderRadius: "0 20px 20px 0",
    padding: "12px 8px",
    cursor: "pointer",
    zIndex: 30,
  },

  bubbleContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },

  rightArrowCircle: {
    background: "#fff",
    borderRadius: "50%",
    width: 22,
    height: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#f39c12",
  },
};