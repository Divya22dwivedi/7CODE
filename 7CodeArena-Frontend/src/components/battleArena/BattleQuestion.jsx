import { useEffect, useMemo } from "react";
import {
    Clock3,
    Flame,
    Trophy,
    User,
    Swords,
    Package,
} from "lucide-react";

import useGameStore from "../../zustandstore/useGameStore";

import MCQBattleQuestion from "./MCQBattleQuestion";
import DSABattleQuestion from "./DSABattleQuestion";

export default function BattleQuestion() {
    const currentQuestion = useGameStore((state) => state.currentQuestion);

    const opponent = useGameStore((state) => state.opponent);
    const username = useGameStore((state) => state.username);
    const level = useGameStore((state) => state.level);

    const bundle = useGameStore((state) => state.bundle);
    const bundleNumber = useGameStore((state) => state.bundleNumber);

    const questionIndex = useGameStore((state) => state.questionIndex);
    const totalQuestions = useGameStore((state) => state.totalQuestions);

    const timeLeft = useGameStore((state) => state.timeLeft);
    const hasAnswered = useGameStore((state) => state.hasAnswered);

    const submitAnswer = useGameStore((state) => state.submitAnswer);
    const opponentAnswered = useGameStore(
        (state) => state.opponentAnswered
    );

    /**
     * ---------------------------------------------------------
     * TIMER
     * ---------------------------------------------------------
     */
    useEffect(() => {
        if (!currentQuestion) return;

        const interval = setInterval(() => {
            useGameStore.getState().tickTimer();
        }, 1000);

        return () => clearInterval(interval);
    }, [currentQuestion]);

    /**
     * ---------------------------------------------------------
     * AUTO SUBMIT WHEN TIMER ENDS
     * ---------------------------------------------------------
     */
    useEffect(() => {
        if (
            timeLeft <= 0 &&
            !hasAnswered &&
            currentQuestion
        ) {
            submitAnswer();
        }
    }, [
        timeLeft,
        hasAnswered,
        currentQuestion,
        submitAnswer,
    ]);

    /**
     * ---------------------------------------------------------
     * QUESTION TYPE NORMALIZATION
     * ---------------------------------------------------------
     */
    const { questionType, questionData } = useMemo(() => {
        if (!currentQuestion) {
            return {
                questionType: "",
                questionData: null,
            };
        }

        const nestedQuestion =
            currentQuestion?.question &&
            typeof currentQuestion.question === "object"
                ? currentQuestion.question
                : currentQuestion;

        const rawType =
            currentQuestion?.questionType ??
            currentQuestion?.questionModel ??
            currentQuestion?.type ??
            nestedQuestion?.questionType ??
            nestedQuestion?.questionModel ??
            nestedQuestion?.type;

        const normalizedType = String(
            rawType || ""
        ).toUpperCase();

        return {
            questionType: normalizedType,
            questionData: nestedQuestion,
        };
    }, [currentQuestion]);

    const isMCQ = questionType === "MCQ";

    const isDSA =
        questionType === "DSA" ||
        questionType === "PROBLEM";

    /**
     * ---------------------------------------------------------
     * BUNDLE PROGRESS
     * ---------------------------------------------------------
     */
    const progressText =
        totalQuestions > 0
            ? `${Math.min(questionIndex + 1, totalQuestions)} / ${totalQuestions}`
            : "0 / 0";

    const timerPercent = Math.max(
        0,
        Math.min(100, (timeLeft / 30) * 100)
    );

    if (!currentQuestion) {
        return (
            <div style={styles.loadingScreen}>
                <div style={styles.loadingCard}>
                    <Swords size={34} />
                    <h2>Loading Battle Question...</h2>
                    <p>Please wait while the arena prepares your question.</p>
                </div>
            </div>
        );
    }

    console.log("🔥 BATTLE CURRENT QUESTION:", currentQuestion);
console.log("🔥 BATTLE QUESTION DATA:", questionData);
console.log("🔥 BATTLE QUESTION TYPE:", questionType);

    return (
        <div style={styles.page}>
            {/* =====================================================
                TOP BATTLE HEADER
            ====================================================== */}
            <header style={styles.header}>
                {/* LEFT */}
                <div style={styles.headerLeft}>
                    <div style={styles.battleIcon}>
                        <Swords size={22} />
                    </div>

                    <div>
                        <div style={styles.arenaTitle}>
                            BATTLE ARENA
                        </div>

                        <div style={styles.bundleInfo}>
                            <Package size={14} />

                            <span>
                                Bundle{" "}
                                {bundleNumber ||
                                    bundle?.bundleNumber ||
                                    "-"}
                            </span>

                            {bundle?.name && (
                                <>
                                    <span style={styles.dot}>
                                        •
                                    </span>

                                    <span>
                                        {bundle.name}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                {/* CENTER */}
                <div style={styles.players}>
                    <div style={styles.player}>
                        <div style={styles.avatar}>
                            <User size={18} />
                        </div>

                        <div>
                            <div style={styles.playerName}>
                                {username || "You"}
                            </div>

                            <div style={styles.playerLevel}>
                                Level {level || 1}
                            </div>
                        </div>
                    </div>

                    <div style={styles.vs}>
                        VS
                    </div>

                    <div style={styles.player}>
                        <div style={styles.avatarOpponent}>
                            <User size={18} />
                        </div>

                        <div>
                            <div style={styles.playerName}>
                                {opponent?.username ||
                                    opponent?.name ||
                                    "Opponent"}
                            </div>

                            <div style={styles.playerLevel}>
                                Level{" "}
                                {opponent?.level || "—"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* RIGHT */}
                <div style={styles.headerRight}>
                    <div
                        style={{
                            ...styles.timer,
                            ...(timeLeft <= 10
                                ? styles.timerDanger
                                : {}),
                        }}
                    >
                        <Clock3 size={18} />

                        <span>
                            {String(
                                Math.max(0, timeLeft)
                            ).padStart(2, "0")}
                            s
                        </span>
                    </div>

                    <div style={styles.questionCounter}>
                        <Trophy size={17} />

                        <span>{progressText}</span>
                    </div>
                </div>
            </header>

            {/* =====================================================
                TIMER BAR
            ====================================================== */}
            <div style={styles.timerTrack}>
                <div
                    style={{
                        ...styles.timerProgress,
                        width: `${timerPercent}%`,
                    }}
                />
            </div>

            {/* =====================================================
                MAIN CONTENT
            ====================================================== */}
            <main style={styles.main}>
                {isMCQ && (
                    <MCQBattleQuestion
                        question={questionData}
                        questionIndex={questionIndex}
                        totalQuestions={totalQuestions}
                        timeLeft={timeLeft}
                        hasAnswered={hasAnswered}
                        opponentAnswered={opponentAnswered}
                    />
                )}

                {isDSA && (
                    <DSABattleQuestion
                        question={questionData}
                        questionIndex={questionIndex}
                        totalQuestions={totalQuestions}
                        timeLeft={timeLeft}
                        hasAnswered={hasAnswered}
                        opponentAnswered={opponentAnswered}
                    />
                )}

                {!isMCQ && !isDSA && (
                    <div style={styles.invalidQuestion}>
                        <Swords size={38} />

                        <h2>
                            Unsupported Question Type
                        </h2>

                        <p>
                            Received:
                            <strong>
                                {" "}
                                {questionType || "Unknown"}
                            </strong>
                        </p>
                    </div>
                )}
            </main>
        </div>
    );
}

const styles = {
    page: {
        width: "100vw",
        height: "100vh",
        minHeight: "100vh",
        background:
            "radial-gradient(circle at top, #172554 0%, #020617 45%, #000 100%)",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        position: "relative",
    },

    header: {
        height: "72px",
        minHeight: "72px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        borderBottom: "1px solid rgba(148,163,184,0.15)",
        background: "rgba(2,6,23,0.94)",
        backdropFilter: "blur(18px)",
        zIndex: 10,
    },

    headerLeft: {
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minWidth: "250px",
    },

    battleIcon: {
        width: "42px",
        height: "42px",
        borderRadius: "12px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
            "linear-gradient(135deg, #7c3aed, #2563eb)",
        boxShadow:
            "0 0 25px rgba(99,102,241,0.35)",
    },

    arenaTitle: {
        fontSize: "13px",
        fontWeight: 900,
        letterSpacing: "1.4px",
    },

    bundleInfo: {
        marginTop: "3px",
        display: "flex",
        alignItems: "center",
        gap: "6px",
        color: "#94a3b8",
        fontSize: "12px",
    },

    dot: {
        color: "#475569",
    },

    players: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "18px",
        flex: 1,
    },

    player: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        minWidth: "120px",
    },

    avatar: {
        width: "34px",
        height: "34px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
            "linear-gradient(135deg,#2563eb,#06b6d4)",
    },

    avatarOpponent: {
        width: "34px",
        height: "34px",
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
            "linear-gradient(135deg,#dc2626,#9333ea)",
    },

    playerName: {
        fontSize: "13px",
        fontWeight: 800,
        maxWidth: "130px",
        overflow: "hidden",
        textOverflow: "ellipsis",
        whiteSpace: "nowrap",
    },

    playerLevel: {
        fontSize: "10px",
        color: "#64748b",
        marginTop: "2px",
    },

    vs: {
        fontSize: "12px",
        fontWeight: 1000,
        color: "#64748b",
        padding: "0 5px",
    },

    headerRight: {
        minWidth: "250px",
        display: "flex",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "10px",
    },

    timer: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "9px 13px",
        borderRadius: "10px",
        background: "rgba(30,41,59,0.8)",
        border: "1px solid rgba(148,163,184,0.2)",
        fontSize: "14px",
        fontWeight: 900,
        fontVariantNumeric: "tabular-nums",
    },

    timerDanger: {
        color: "#f87171",
        borderColor: "rgba(248,113,113,0.4)",
    },

    questionCounter: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "9px 13px",
        borderRadius: "10px",
        background: "rgba(30,41,59,0.65)",
        color: "#cbd5e1",
        fontSize: "13px",
        fontWeight: 800,
    },

    timerTrack: {
        width: "100%",
        height: "3px",
        background: "rgba(30,41,59,0.8)",
        flexShrink: 0,
    },

    timerProgress: {
        height: "100%",
        background:
            "linear-gradient(90deg,#22c55e,#eab308,#ef4444)",
        transition: "width 1s linear",
    },

    main: {
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
    },

    loadingScreen: {
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#020617",
        color: "#f8fafc",
    },

    loadingCard: {
        textAlign: "center",
        padding: "40px",
        borderRadius: "20px",
        background: "rgba(15,23,42,0.85)",
        border: "1px solid rgba(148,163,184,0.15)",
    },

    invalidQuestion: {
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "10px",
        color: "#94a3b8",
    },
};