import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const BOX_WIDTH = 900;
const CARD_WIDTH = 390;
const CARD_HEIGHT = 320;
const SIDE_SCALE = 0.75;
const SIDE_VISIBLE = CARD_WIDTH / 2;
const CENTER_X = (BOX_WIDTH - CARD_WIDTH) / 2;

export default function ThreeDCarouselLayout({ items, isLoading, renderItem, emptyMessage = "No Arena Available" }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(null);
  const [animating, setAnimating] = useState(false);
  const [entering, setEntering] = useState(false);

  useEffect(() => {
    const style = document.createElement("style");
    style.innerHTML = `
      @keyframes carouselShimmer {
        0% { background-position: 200% 0; }
        100% { background-position: -200% 0; }
      }
    `;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);

  const next = () => {
    if (animating || !items || items.length <= 1) return;
    setDirection("right");
    setAnimating(true);
    setTimeout(() => {
      setIndex((i) => (i === items.length - 1 ? 0 : i + 1));
      setEntering(true);
      setTimeout(() => {
        setEntering(false);
        setAnimating(false);
      }, 150);
    }, 150);
  };

  const prev = () => {
    if (animating || !items || items.length <= 1) return;
    setDirection("left");
    setAnimating(true);
    setTimeout(() => {
      setIndex((i) => (i === 0 ? items.length - 1 : i - 1));
      setEntering(true);
      setTimeout(() => {
        setEntering(false);
        setAnimating(false);
      }, 150);
    }, 150);
  };

  if (isLoading || !items) {
    return (
      <div style={styles.wrapper}>
        <div style={styles.carouselShell}>
          <div style={styles.carouselBox}>
            <div style={{ ...styles.card, ...styles.leftCard, ...styles.shimmerCard }} />
            <div style={{ ...styles.card, ...styles.centerCard, ...styles.shimmerCard }} />
            <div style={{ ...styles.card, ...styles.rightCard, ...styles.shimmerCard }} />
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div style={styles.wrapper}>
        <h2 style={{ color: "#94a3b8" }}>{emptyMessage}</h2>
      </div>
    );
  }

  const leftItem = items[(index - 1 + items.length) % items.length];
  const centerItem = items[index];
  const rightItem = items[(index + 1) % items.length];

  const getPositionProps = (position) => {
    let positionStyle = position === "center" ? styles.centerCard : position === "left" ? styles.leftCard : styles.rightCard;

    if ((animating || entering) && position === "center") {
      positionStyle = { ...positionStyle, transform: "scaleX(1) scaleY(0.82)" };
    }
    if (animating && direction === "right" && position === "left") {
      positionStyle = { ...positionStyle, opacity: 0.15, transform: "translateX(-80px) scale(0.6)" };
    }
    if (animating && direction === "left" && position === "right") {
      positionStyle = { ...positionStyle, opacity: 0.15, transform: "translateX(80px) scale(0.6)" };
    }

    return {
      position,
      baseCardStyle: { ...styles.card, ...positionStyle },
    };
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.carouselShell}>
        {items.length > 1 && <ChevronLeft size={90} style={styles.leftArrow} onClick={prev} />}

        <div style={styles.carouselBox}>
  {items.length > 1 && leftItem && 
    renderItem(leftItem, getPositionProps("left"), (index - 1 + items.length) % items.length)}
  
  {centerItem && 
    renderItem(centerItem, getPositionProps("center"), index)}
  
  {items.length > 1 && rightItem && 
    renderItem(rightItem, getPositionProps("right"), (index + 1) % items.length)}
</div>

        {items.length > 1 && <ChevronRight size={90} style={styles.rightArrow} onClick={next} />}
      </div>
    </div>
  );
}

const styles = {
  wrapper: { width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" },
  shimmerCard: { overflow: "hidden", background: "linear-gradient(90deg, #1e293b 25%, #334155 50%, #1e293b 75%)", backgroundSize: "200% 100%", animation: "carouselShimmer 1.5s infinite linear" },
  carouselBox: { width: BOX_WIDTH, height: 430, position: "relative", overflow: "hidden" },
  carouselShell: { width: BOX_WIDTH + 160, height: 340, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" },
  leftArrow: { position: "absolute", left: 25, color: "#22c55e", cursor: "pointer", zIndex: 10, transition: "opacity 0.3s" },
  rightArrow: { position: "absolute", right: 25, color: "#22c55e", cursor: "pointer", zIndex: 10, transition: "opacity 0.3s" },
  card: { width: CARD_WIDTH, height: CARD_HEIGHT, padding: 20, borderRadius: 16, color: "#fff", position: "absolute", transition: "all 0.42s cubic-bezier(0.22, 1, 0.36, 1)", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" },
  centerCard: { left: CENTER_X, top: 35, transform: "scale(1)", zIndex: 3 },
  leftCard: { left: CENTER_X - SIDE_VISIBLE, top: 44, transform: `scale(${SIDE_SCALE})`, zIndex: 2, opacity: 0.6 },
  rightCard: { left: CENTER_X + SIDE_VISIBLE, top: 44, transform: `scale(${SIDE_SCALE})`, zIndex: 2, opacity: 0.6 },
};