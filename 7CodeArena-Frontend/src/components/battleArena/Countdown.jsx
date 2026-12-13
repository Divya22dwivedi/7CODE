import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

import useGameStore from "../../zustandstore/useGameStore";

export default function Countdown() {
    const phase = useGameStore(
        (state) => state.phase
    );

    const questionStartTime = useGameStore(
        (state) => state.questionStartTime
    );

    const bundleNumber = useGameStore(
        (state) => state.bundleNumber
    );

    const currentQuestion = useGameStore(
        (state) => state.currentQuestion
    );

    const [count, setCount] = useState(3);

    /*
    |--------------------------------------------------------------------------
    | COUNTDOWN
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (phase !== "countdown") {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | SERVER TIMESTAMP BASED COUNTDOWN
        |--------------------------------------------------------------------------
        */

        const startTime = Number(
            questionStartTime
        );

        const calculateCount = () => {
            if (!startTime) {
                return 3;
            }

            const elapsed =
                Date.now() - startTime;

            const remaining =
                Math.ceil(
                    (3000 - elapsed) / 1000
                );

            return Math.max(
                0,
                Math.min(3, remaining)
            );
        };

        setCount(calculateCount());

        const interval = setInterval(() => {
            const nextCount =
                calculateCount();

            setCount(nextCount);

            if (nextCount <= 0) {
                clearInterval(interval);
            }
        }, 100);

        return () => {
            clearInterval(interval);
        };
    }, [
        phase,
        questionStartTime,
    ]);

    /*
    |--------------------------------------------------------------------------
    | BUNDLE QUESTION INFO
    |--------------------------------------------------------------------------
    */

    const questionType =
        currentQuestion?.questionType ||
        currentQuestion?.questionModel;

    /*
    |--------------------------------------------------------------------------
    | UI
    |--------------------------------------------------------------------------
    */

    return (
        <div
            className="h-screen flex items-center justify-center text-white relative overflow-hidden"
            style={{
                background:
                    "radial-gradient(circle at center, #111827 0%, #000000 75%)",
            }}
        >
            {/* Background glow */}

            <div
                style={{
                    position: "absolute",
                    width: "500px",
                    height: "500px",
                    borderRadius: "50%",
                    background:
                        "rgba(59,130,246,0.08)",
                    filter: "blur(80px)",
                }}
            />

            {/* Bundle information */}

            {bundleNumber && (
                <div
                    style={{
                        position: "absolute",
                        top: "45px",
                        left: "50%",
                        transform:
                            "translateX(-50%)",
                        textAlign: "center",
                        zIndex: 2,
                    }}
                >
                    <div
                        style={{
                            fontSize: "13px",
                            color: "#9ca3af",
                            textTransform:
                                "uppercase",
                            letterSpacing:
                                "2px",
                        }}
                    >
                        Battle Bundle
                    </div>

                    <div
                        style={{
                            fontSize: "22px",
                            fontWeight: 800,
                            marginTop: "5px",
                        }}
                    >
                        Bundle #{bundleNumber}
                    </div>
                </div>
            )}

            {/* Countdown */}

            <AnimatePresence mode="wait">
                <motion.div
                    key={count}
                    initial={{
                        scale: 0.3,
                        opacity: 0,
                    }}
                    animate={{
                        scale: 1,
                        opacity: 1,
                    }}
                    exit={{
                        scale: 1.7,
                        opacity: 0,
                    }}
                    transition={{
                        duration: 0.35,
                        ease: "easeOut",
                    }}
                    style={{
                        position: "relative",
                        zIndex: 3,
                        textAlign: "center",
                    }}
                >
                    <div
                        style={{
                            fontSize:
                                count === 0
                                    ? "72px"
                                    : "110px",
                            fontWeight: 900,
                            lineHeight: 1,
                            textShadow:
                                "0 0 40px rgba(255,255,255,0.35)",
                        }}
                    >
                        {count === 0
                            ? "GO!"
                            : count}
                    </div>

                    {count > 0 && (
                        <div
                            style={{
                                marginTop: "20px",
                                color: "#9ca3af",
                                fontSize: "15px",
                            }}
                        >
                            Get ready...
                        </div>
                    )}

                    {count === 0 &&
                        questionType && (
                            <motion.div
                                initial={{
                                    opacity: 0,
                                    y: 15,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                }}
                                style={{
                                    marginTop:
                                        "20px",
                                    color:
                                        questionType ===
                                        "MCQ"
                                            ? "#60a5fa"
                                            : "#4ade80",
                                    fontWeight: 700,
                                    fontSize:
                                        "18px",
                                }}
                            >
                                {questionType ===
                                "MCQ"
                                    ? "🧠 MCQ"
                                    : "💻 DSA"}
                            </motion.div>
                        )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
}