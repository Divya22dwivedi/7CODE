import { motion } from "framer-motion";

export function Screen({ children }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 30,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        y: -30,
      }}
      transition={{
        duration: 0.25,
      }}
      style={styles.screen}
    >
      {children}
    </motion.div>
  );
}

export function Overlay({ children }) {
  return (
    <motion.div
      initial={{
        opacity: 0,
      }}
      animate={{
        opacity: 1,
      }}
      exit={{
        opacity: 0,
      }}
      style={styles.overlay}
    >
      {children}
    </motion.div>
  );
}

const styles = {
  screen: {
    position: "absolute",
    inset: 0,
  },

  overlay: {
    position: "absolute",
    inset: 0,
    zIndex: 100,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};