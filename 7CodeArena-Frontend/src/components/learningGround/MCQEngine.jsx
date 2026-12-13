import { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Lightbulb, ChevronRight } from 'lucide-react';

export const MCQEngine = ({ questions }) => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  // ✅ Prevent crash if no questions yet
  if (!questions || questions.length === 0) {
    return (
      <div className="text-center text-gray-400 mt-10">
        Loading questions...
      </div>
    );
  }

  const currentQ = questions[currentIdx];

  // ✅ Prevent crash if next questions not loaded yet
  if (!currentQ) {
    return (
      <div className="text-center text-gray-400 mt-10">
        Loading next questions...
      </div>
    );
  }

  // ✅ Handle Option Select
  const handleSelect = async (idx) => {
    if (selectedOption !== null || submitting) return;

    setSelectedOption(idx);
    setSubmitting(true);

    try {
      const res = await axios.post(
        `/api/mcq/submit/${currentQ._id}`,
        { selectedOption: idx }
      );

      const { isCorrect, points } = res.data;

      if (isCorrect) {
        setScore(prev => prev + (points || 0));
        setStreak(prev => prev + 1);
      } else {
        setStreak(0);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ Next Question (infinite safe)
  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setSelectedOption(null);
      setShowExplanation(false);
      setCurrentIdx(prev => prev + 1);
    } else {
      // Wait for more questions from infinite scroll
      console.log("Waiting for more questions...");
    }
  };

  // ✅ Progress (safe for dynamic length)
  const progress =
    ((currentIdx + 1) / Math.max(questions.length, 1)) * 100;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      <div className="rounded-3xl bg-[#111114] border border-white/5 p-8 shadow-2xl">

        {/* 🔥 Header */}
        <div className="flex justify-between items-center mb-6">
          <span className="text-cyan-400 text-sm font-mono">
            Q. {currentIdx + 1}
          </span>

          <div className="flex gap-4 text-sm">
            <span className="text-yellow-400">Score: {score}</span>
            <span className="text-green-400">Streak: {streak}</span>
          </div>
        </div>

        {/* 🔥 Progress Bar */}
        <div className="w-full bg-gray-800 h-2 rounded-full mb-8">
          <div
            className="bg-cyan-500 h-2 rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* 🧠 Question */}
        <h2 className="text-2xl text-gray-100 mb-10 leading-snug">
          {currentQ.question}
        </h2>

        {/* 🔘 Options */}
        <div className="grid gap-4">
          {currentQ.options.map((option, i) => {
            const isCorrect = i === currentQ.correctAnswer;
            const isSelected = i === selectedOption;
            const reveal = selectedOption !== null;

            return (
              <button
                key={i}
                disabled={reveal || submitting}
                onClick={() => handleSelect(i)}
                className={`flex items-center justify-between p-5 rounded-xl border-2 transition-all duration-300 ${
                  reveal
                    ? isCorrect
                      ? 'border-green-500 bg-green-500/10'
                      : isSelected
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-gray-800 opacity-50'
                    : 'border-gray-800 bg-white/5 hover:border-cyan-500 hover:bg-white/[0.07]'
                }`}
              >
                <span
                  className={
                    reveal && isCorrect
                      ? 'text-green-400 font-bold'
                      : 'text-gray-300'
                  }
                >
                  {option}
                </span>

                {reveal && isCorrect && (
                  <CheckCircle2 className="text-green-500" size={20} />
                )}

                {reveal && isSelected && !isCorrect && (
                  <XCircle className="text-red-500" size={20} />
                )}
              </button>
            );
          })}
        </div>

        {/* 🔥 Actions */}
        <div className="mt-10 flex flex-wrap gap-4 items-center border-t border-white/5 pt-8">
          {selectedOption !== null && (
            <>
              <button
                onClick={() => setShowExplanation(!showExplanation)}
                className="flex items-center gap-2 text-sm font-bold text-yellow-500 hover:text-yellow-400"
              >
                <Lightbulb size={18} />
                {showExplanation ? "HIDE SOLUTION" : "VIEW SOLUTION"}
              </button>

              <button
                onClick={handleNext}
                className="ml-auto flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white px-8 py-3 rounded-xl font-bold"
              >
                NEXT <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>

        {/* 💡 Explanation */}
        <AnimatePresence>
          {showExplanation && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-6 p-6 rounded-xl bg-white/5 border border-white/10 text-sm text-gray-400">
                <span className="text-cyan-500 block mb-2 uppercase tracking-widest">
                  Logic:
                </span>
                {currentQ.explanation}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 🔄 Loading More Indicator */}
        {currentIdx === questions.length - 1 && (
          <div className="text-center text-gray-500 mt-6">
            Loading more questions...
          </div>
        )}

      </div>
    </div>
  );
};