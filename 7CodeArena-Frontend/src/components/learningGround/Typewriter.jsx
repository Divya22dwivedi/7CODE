import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function Typewriter({
  text,
  typingSpeed = 120,
  deletingSpeed = 90,
  pauseTime = 2000,
  deleteCount = 5
}) {
  const [displayText, setDisplayText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const minLength = text.length - deleteCount;

  useEffect(() => {
  let timeout;

  if (!isDeleting && displayText.length < text.length) {
    timeout = setTimeout(() => {
      setDisplayText(prev => text.slice(0, prev.length + 1));
    }, typingSpeed);
  }

  else if (!isDeleting && displayText.length === text.length) {
    timeout = setTimeout(() => setIsDeleting(true), pauseTime);
  }

  else if (isDeleting && displayText.length > minLength) {
    timeout = setTimeout(() => {
      setDisplayText(prev => text.slice(0, prev.length - 1));
    }, deletingSpeed);
  }

  else if (isDeleting && displayText.length === minLength) {
    timeout = setTimeout(() => setIsDeleting(false), deletingSpeed);
  }

  return () => clearTimeout(timeout);

}, [displayText, isDeleting, text, typingSpeed, deletingSpeed, pauseTime, minLength]);

  return (
    <motion.span
     
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      {displayText}

      <motion.span
  className=" text-black"
  animate={{ opacity: [0, 1, 0] }}
  transition={{ duration: 1, repeat: Infinity }}
>
  _
</motion.span>
    </motion.span>
  );
}