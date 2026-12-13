import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import socket from "../../utils/socket"; // import your socket
import useGameStore from "../../zustandstore/useGameStore";

export default function CoinAnimation({
  count = 14,
  duration = 0.9,
  spread = 200,
  trigger = 0, // use a changing number to retrigger animation
  onComplete
}) {
  const [animationKey, setAnimationKey] = useState(0);
  const coins = useMemo(() => {
    return Array.from({ length: count }).map(() => {
      const angle = Math.random() * Math.PI; // arc spread
      const distance = Math.random() * spread;

      return {
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        delay: Math.random() * 0.3,
        rotate: Math.random() * 360,
        scale: 0.6 + Math.random() * 0.6
      };
    });
  }, [count, spread, animationKey]);

  // Retrigger animation on `trigger` change
  useEffect(() => {
    setAnimationKey((prev) => prev + 1);
  }, [trigger]);

  /* ───────────────────────────── */
  /* 🔊 Optional Sound Effect */
  /* ───────────────────────────── */
  useEffect(() => {
    try {
      const audio = new Audio("/sounds/coin.mp3");
      audio.volume = 0.4;
      audio.play().catch(() => {});
    } catch (err) {
      // ignore if sound fails
    }
  }, [animationKey]);

  /* ───────────────────────────── */
  /* 🎉 Completion Callback */
  /* ───────────────────────────── */
  useEffect(() => {
    if (!onComplete) return;

    const timer = setTimeout(() => {
      onComplete();
    }, duration * 1000 + 400);

    return () => clearTimeout(timer);
  }, [duration, onComplete, animationKey]);

  return (
    <>
      {coins.map((coin, i) => (
        <motion.div
          key={i + animationKey} // unique key per animation
          initial={{
            x: 0,
            y: -60,
            opacity: 0,
            scale: coin.scale,
            rotate: coin.rotate
          }}
          animate={{
            x: coin.x,
            y: coin.y + 220,
            opacity: [0, 1, 1, 0],
            scale: [coin.scale, 1.3, 1, 0.8],
            rotate: coin.rotate + 360
          }}
          transition={{
            duration: duration,
            delay: coin.delay + i * 0.04,
            ease: "easeOut"
          }}
          style={styles.coin}
        />
      ))}
    </>
  );
}

const styles = {
  coin: {
    position: "absolute",
    top: 40,
    left: "50%",
    width: 18,
    height: 18,
    borderRadius: "50%",
    background: "radial-gradient(circle at 30% 30%, #fde68a, #facc15)",
    boxShadow: "0 0 8px rgba(250,204,21,0.8)",
    pointerEvents: "none",
    zIndex: 50
  }
};