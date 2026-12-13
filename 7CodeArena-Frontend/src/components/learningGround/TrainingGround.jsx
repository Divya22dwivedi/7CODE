
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  Flame,
  Clock3,
  CheckCircle2,
  Brain,
  Code2,
} from "lucide-react";

import useGameStore from "../../zustandstore/useGameStore";

export default function BattleQuestion() {
  const {
    currentQuestion,
    selectedAnswer,
    selectAnswer,
    submitAnswer,
    hasAnswered,
    opponentAnswered,
    timeLeft,
    phase,
    correctAnswer,
    totalQuestions,
    questionIndex,
    opponent,
    username,
    level,
    coins,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState("mcq");

  /* ───────────────────────────── */
  /* ⏳ TIMER LOOP */
  /* ───────────────────────────── */
  useEffect(() => {
    if (phase !== "question") return;

    const interval = setInterval(() => {
      useGameStore.getState().tickTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [phase]);

  /* ───────────────────────────── */
  /* ⏳ AUTO SUBMIT */
  /* ───────────────────────────── */
  useEffect(() => {
    if (timeLeft === 0 && !hasAnswered && phase === "question") {
      submitAnswer();
    }
  }, [timeLeft, hasAnswered, phase, submitAnswer]);

  if (!currentQuestion) return null;

  const isResultPhase = phase === "result";

  const renderFireIcons = () => {
    return Array.from({ length: 5 }).map((_, index) => (
      <div
        key={index}
        style={{
          width: "28px",
          height: "28px",
          borderRadius: "50%",
          background: "rgba(0,0,0,0.5)",
          border: "2px solid #3b3b3b",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Flame
          size={16}
          color={index < 2 ? "#ff8a00" : "#555"}
          fill={index < 2 ? "#ff8a00" : "transparent"}
        />
      </div>
    ));
  };

  return (
    <div
      style={{
        width: "100%",
        height: "100vh",
        background:
          "radial-gradient(circle at top, #111827 0%, #050505 70%)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        color: "white",
      }}
    >
      {/* ───────────────────────────── */}
      {/* 🔝 TOP BATTLE BAR */}
      {/* ───────────────────────────── */}
      <div
        style={{
          width: "100%",
          height: "120px",
          background:
            "linear-gradient(to bottom, #18181b 0%, #0f0f10 100%)",
          borderBottom: "2px solid #27272a",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 28px",
          boxSizing: "border-box",
          position: "relative",
          flexShrink: 0,
        }}
      >
        {/* LEFT PLAYER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "18px",
            width: "35%",
          }}
        >
          {/* CHAT */}
          <motion.div
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 0 20px rgba(34,197,94,0.4)",
            }}
          >
            <MessageCircle size={26} />
          </motion.div>

          {/* PLAYER */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                background:
                  "linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)",
                border: "3px solid #3b82f6",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {username?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                {username || "Player"}
              </div>

              <div
                style={{
                  color: "#a1a1aa",
                  fontSize: "14px",
                  marginTop: "4px",
                }}
              >
                Level {level}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "10px",
                }}
              >
                {renderFireIcons()}
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE POT */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            top: "50%",
            marginTop: "-20px",
          }}
        >
          <motion.div
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              repeat: Infinity,
              duration: 2,
            }}
            style={{
              minWidth: "180px",
              height: "52px",
              borderRadius: "999px",
              background:
                "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "12px",
              fontWeight: 800,
              fontSize: "22px",
              color: "black",
              boxShadow: "0 0 25px rgba(251,191,36,0.45)",
              border: "3px solid #fde68a",
              padding: "0 26px",
            }}
          >
            🪙 {coins * 2}
          </motion.div>
        </div>

        {/* RIGHT PLAYER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "flex-end",
            gap: "18px",
            width: "35%",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
            }}
          >
            <div
              style={{
                textAlign: "right",
              }}
            >
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: 700,
                }}
              >
                {opponent?.username || "Opponent"}
              </div>

              <div
                style={{
                  color: "#a1a1aa",
                  fontSize: "14px",
                  marginTop: "4px",
                }}
              >
                Level {opponent?.level || 1}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginTop: "10px",
                  justifyContent: "flex-end",
                }}
              >
                {renderFireIcons()}
              </div>
            </div>

            <div
              style={{
                width: "68px",
                height: "68px",
                borderRadius: "18px",
                background:
                  "linear-gradient(135deg, #ef4444 0%, #f97316 100%)",
                border: "3px solid #ef4444",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "28px",
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {opponent?.username?.charAt(0)?.toUpperCase() || "O"}
            </div>
          </div>
        </div>
      </div>

      {/* ───────────────────────────── */}
      {/* QUESTION SECTION */}
      {/* ───────────────────────────── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          overflow: "hidden",
        }}
      >
        {/* LEFT TAB PANEL */}
        <div
          style={{
            width: "240px",
            background: "rgba(10,10,10,0.92)",
            borderRight: "1px solid #27272a",
            padding: "24px 16px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            gap: "16px",
          }}
        >
          <button
            onClick={() => setActiveTab("mcq")}
            style={{
              width: "100%",
              padding: "18px 16px",
              borderRadius: "18px",
              border:
                activeTab === "mcq"
                  ? "2px solid #3b82f6"
                  : "2px solid transparent",
              background:
                activeTab === "mcq"
                  ? "linear-gradient(135deg,#2563eb,#1d4ed8)"
                  : "#18181b",
              color: "white",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontWeight: 700,
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            <Brain size={20} />
            MCQ Question
          </button>

          <button
            onClick={() => setActiveTab("dsa")}
            style={{
              width: "100%",
              padding: "18px 16px",
              borderRadius: "18px",
              border:
                activeTab === "dsa"
                  ? "2px solid #22c55e"
                  : "2px solid transparent",
              background:
                activeTab === "dsa"
                  ? "linear-gradient(135deg,#16a34a,#15803d)"
                  : "#18181b",
              color: "white",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              fontWeight: 700,
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            <Code2 size={20} />
            DSA Question
          </button>

          {/* TIMER */}
          <div
            style={{
              marginTop: "20px",
              background: "#111827",
              borderRadius: "20px",
              padding: "22px",
              border: "1px solid #374151",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: "14px",
                color: "#9ca3af",
              }}
            >
              <Clock3 size={18} />
              Remaining Time
            </div>

            <div
              style={{
                fontSize: "42px",
                fontWeight: 800,
                color: timeLeft <= 5 ? "#ef4444" : "#22c55e",
              }}
            >
              {timeLeft}s
            </div>
          </div>

          {/* STATUS */}
          <div
            style={{
              background: "#111827",
              borderRadius: "20px",
              padding: "22px",
              border: "1px solid #374151",
            }}
          >
            <div
              style={{
                color: "#9ca3af",
                marginBottom: "12px",
                fontSize: "14px",
              }}
            >
              Battle Progress
            </div>

            <div
              style={{
                fontWeight: 700,
                fontSize: "18px",
              }}
            >
              {questionIndex + 1} / {totalQuestions}
            </div>

            <div
              style={{
                marginTop: "18px",
                color: opponentAnswered
                  ? "#22c55e"
                  : "#facc15",
                fontWeight: 600,
              }}
            >
              {opponentAnswered
                ? "Opponent Answered ✅"
                : "Opponent Thinking..."}
            </div>
          </div>
        </div>

        {/* MAIN QUESTION AREA */}
        <div
          style={{
            flex: 1,
            padding: "36px",
            overflowY: "auto",
            boxSizing: "border-box",
          }}
        >
          {/* QUESTION CARD */}
          <motion.div
            key={currentQuestion.question}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            style={{
              width: "100%",
              maxWidth: "1100px",
              margin: "0 auto",
              background: "rgba(17,24,39,0.92)",
              borderRadius: "28px",
              border: "1px solid #374151",
              padding: "38px",
              boxSizing: "border-box",
              boxShadow: "0 10px 40px rgba(0,0,0,0.45)",
            }}
          >
            {/* TITLE */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "28px",
              }}
            >
              <div>
                <div
                  style={{
                    color: "#60a5fa",
                    fontSize: "14px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                  }}
                >
                  {activeTab === "mcq"
                    ? "MCQ Challenge"
                    : "DSA Challenge"}
                </div>

                <div
                  style={{
                    marginTop: "8px",
                    fontSize: "30px",
                    fontWeight: 800,
                  }}
                >
                  Coding Battle Arena
                </div>
              </div>

              {hasAnswered && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  style={{
                    background: "rgba(34,197,94,0.15)",
                    border: "1px solid #22c55e",
                    borderRadius: "999px",
                    padding: "10px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    color: "#4ade80",
                    fontWeight: 700,
                  }}
                >
                  <CheckCircle2 size={18} />
                  Answer Locked
                </motion.div>
              )}
            </div>

            {/* QUESTION */}
            <div
              style={{
                fontSize: "26px",
                lineHeight: 1.7,
                fontWeight: 600,
                color: "#f3f4f6",
                marginBottom: "36px",
              }}
            >
              {currentQuestion.question}
            </div>

            {/* OPTIONS */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "18px",
              }}
            >
              {currentQuestion.options.map((opt, index) => {
                const isSelected = selectedAnswer === index;
                const isCorrect = correctAnswer === index;

                let background = "#111827";
                let border = "1px solid #374151";

                if (isResultPhase) {
                  if (isCorrect) {
                    background = "linear-gradient(135deg,#16a34a,#15803d)";
                    border = "1px solid #4ade80";
                  } else if (isSelected && !isCorrect) {
                    background = "linear-gradient(135deg,#dc2626,#991b1b)";
                    border = "1px solid #f87171";
                  }
                } else if (isSelected) {
                  background =
                    "linear-gradient(135deg,#2563eb,#1d4ed8)";
                  border = "1px solid #60a5fa";
                }

                return (
                  <motion.button
                    key={index}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => selectAnswer(index)}
                    disabled={hasAnswered || isResultPhase}
                    style={{
                      width: "100%",
                      minHeight: "110px",
                      borderRadius: "22px",
                      border,
                      background,
                      color: "white",
                      cursor: "pointer",
                      textAlign: "left",
                      padding: "24px",
                      boxSizing: "border-box",
                      fontSize: "18px",
                      fontWeight: 600,
                      transition: "0.25s",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        gap: "16px",
                        alignItems: "flex-start",
                      }}
                    >
                      <div
                        style={{
                          width: "36px",
                          height: "36px",
                          borderRadius: "50%",
                          background: "rgba(255,255,255,0.15)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          fontWeight: 800,
                        }}
                      >
                        {String.fromCharCode(65 + index)}
                      </div>

                      <div
                        style={{
                          lineHeight: 1.6,
                        }}
                      >
                        {opt}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* RESULT */}
            <AnimatePresence>
              {isResultPhase && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  style={{
                    marginTop: "34px",
                    width: "100%",
                    height: "90px",
                    borderRadius: "22px",
                    background:
                      selectedAnswer === correctAnswer
                        ? "linear-gradient(135deg,#16a34a,#15803d)"
                        : "linear-gradient(135deg,#dc2626,#991b1b)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "28px",
                    fontWeight: 800,
                    boxShadow:
                      selectedAnswer === correctAnswer
                        ? "0 0 35px rgba(34,197,94,0.45)"
                        : "0 0 35px rgba(239,68,68,0.45)",
                  }}
                >
                  {selectedAnswer === correctAnswer
                    ? "+10 Coins 💥 Correct Answer"
                    : "Wrong Answer 💔"}
                </motion.div>
              )}
            </AnimatePresence>

            {/* ACTION */}
            {!isResultPhase && (
              <div
                style={{
                  width: "100%",
                  display: "flex",
                  justifyContent: "center",
                  marginTop: "34px",
                }}
              >
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={submitAnswer}
                  disabled={selectedAnswer === null || hasAnswered}
                  style={{
                    height: "64px",
                    padding: "0 42px",
                    borderRadius: "999px",
                    border: "none",
                    background:
                      selectedAnswer === null || hasAnswered
                        ? "#374151"
                        : "linear-gradient(135deg,#2563eb,#1d4ed8)",
                    color: "white",
                    fontSize: "18px",
                    fontWeight: 700,
                    cursor:
                      selectedAnswer === null || hasAnswered
                        ? "not-allowed"
                        : "pointer",
                    boxShadow:
                      selectedAnswer === null || hasAnswered
                        ? "none"
                        : "0 0 30px rgba(59,130,246,0.35)",
                  }}
                >
                  {hasAnswered
                    ? "Submitted"
                    : "Submit Answer"}
                </motion.button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
