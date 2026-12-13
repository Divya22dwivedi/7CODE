import { motion } from "framer-motion";
import { useEffect } from "react";
import useGameStore from "../../zustandstore/useGameStore";

export default function ResultScreen() {
  const {
    selectedAnswer,
    correctAnswer,
    opponentAnswered,
    phase,  
  } = useGameStore(); 

  const isCorrect = selectedAnswer === correctAnswer;

  /* ───────────────────────────── */
  /* ⛔ DO NOT HANDLE NEXT HERE */
  /* handled in BattleQuestion */
  /* ───────────────────────────── */

  if (phase !== "result") return null;

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-black text-white">

      {/* 💥 MAIN RESULT */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1.3 }}
        transition={{ type: "spring", stiffness: 200 }}
        className={`text-5xl font-bold ${
          isCorrect ? "text-green-400" : "text-red-400"
        }`}
      >
        {isCorrect ? "Correct ✅" : "Wrong ❌"}
      </motion.div>

      {/* ⚔️ DAMAGE EFFECT */}
      <motion.div
        initial={{ x: 0, opacity: 0 }}
        animate={{
          x: isCorrect ? [0, -30, 30, 0] : [0, 30, -30, 0],
          opacity: 1,
        }}
        transition={{ duration: 0.4 }}
        className="mt-6 text-xl"
      >
        {isCorrect ? "Opponent -10 HP ⚔️" : "You -10 HP 💥"}
      </motion.div>

      {/* ⚡ SPEED BONUS FEEL */}
      {isCorrect && opponentAnswered && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-3 text-blue-400 text-sm"
        >
          ⚡ Faster than opponent!
        </motion.div>
      )}

      {/* 💰 REWARD VISUAL (ONLY UI, NOT LOGIC) */}
      {isCorrect && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-yellow-400 text-xl"
        >
          +Coins 💰 | +XP ⭐
        </motion.div>
      )}

      {/* ⏳ NEXT INDICATOR */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mt-8 text-gray-400 text-sm"
      >
        Next question loading...
      </motion.div>
    </div>
  );
}