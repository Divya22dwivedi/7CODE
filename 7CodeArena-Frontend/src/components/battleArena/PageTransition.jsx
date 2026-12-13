import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";

export default function PageTransition({ children }) {
  const { direction } = useGame();

  const variants = {
    initial: {
      y: direction === "up" ? -60 : 60,
      opacity: 0
    },
    animate: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.45,
        ease: "easeOut"
      }
    },
    exit: {
      y: direction === "up" ? 60 : -60,
      opacity: 0,
      transition: {
        duration: 0.35,
        ease: "easeIn"
      }
    }
  };

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{ width: "100%", height: "100%" }}
    >
      {children}
    </motion.div>
  );
}
