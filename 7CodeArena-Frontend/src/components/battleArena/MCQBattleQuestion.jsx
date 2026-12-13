import { useMemo } from "react";
import {
    CheckCircle2,
    Circle,
    Send,
    ShieldCheck,
    Swords,
    Timer,
    XCircle,
} from "lucide-react";

import useGameStore from "../../zustandstore/useGameStore";

export default function MCQBattleQuestion({
    question,
    questionIndex = 0,
    totalQuestions = 0,
    timeLeft = 0,
    hasAnswered = false,
    opponentAnswered = false,
}) {
    const selectedAnswer = useGameStore(
        (state) => state.selectedAnswer
    );

    
    const selectAnswer = useGameStore(
        (state) => state.selectAnswer
    );

    const submitAnswer = useGameStore(
        (state) => state.submitAnswer
    );

    const correctAnswer = useGameStore(
        (state) => state.correctAnswer
    );

    const result = useGameStore(
        (state) => state.result
    );

    const options = useMemo(() => {
        if (!question) return [];

        return (
            question.options ||
            question.choices ||
            question.answers ||
            []
        );
    }, [question]);

    const questionText =
        question?.question ||
        question?.questionText ||
        question?.text ||
        question?.title ||
        "Question unavailable";

    const category =
        question?.category ||
        question?.topic ||
        "General";

    const difficulty =
        question?.difficulty || "Medium";

    const points =
        question?.points ??
        question?.score ??
        10;

    const isCorrect =
        hasAnswered &&
        correctAnswer !== undefined &&
        correctAnswer !== null &&
        Number(correctAnswer) === Number(selectedAnswer);

    const handleSubmit = () => {
        if (hasAnswered) return;

        if (
            selectedAnswer === null ||
            selectedAnswer === undefined
        ) {
            return;
        }

        submitAnswer();
    };

    return (
        <div style={styles.wrapper}>
            {/* =================================================
                LEFT SIDE QUESTION
            ================================================== */}
            <section style={styles.questionSection}>
                {/* META */}
                <div style={styles.metaRow}>
                    <span style={styles.badge}>
                        MCQ
                    </span>

                    

                    <span style={styles.meta}>
                        {category}
                    </span>

                    <span style={styles.separator}>
                        •
                    </span>

                    <span style={styles.meta}>
                        {difficulty}
                    </span>

                    <span style={styles.separator}>
                        •
                    </span>

                    <span style={styles.meta}>
                        {points} pts
                    </span>
                </div>

                {/* QUESTION NUMBER */}
                <div style={styles.questionNumber}>
                    Question {questionIndex + 1}
                    {totalQuestions > 0 &&
                        ` of ${totalQuestions}`}
                </div>

                {/* QUESTION */}
                <h1 style={styles.question}>
                    {questionText}
                </h1>

                {/* OPTIONS */}
                <div style={styles.optionsGrid}>
                    {options.map((option, index) => {
                        const isSelected =
                            Number(selectedAnswer) ===
                            index;

                        const isCorrectOption =
                            hasAnswered &&
                            correctAnswer !==
                                undefined &&
                            Number(correctAnswer) ===
                                index;

                        const isWrongSelected =
                            hasAnswered &&
                            isSelected &&
                            !isCorrectOption;

                        return (
                            <button
                                key={index}
                                type="button"
                                disabled={hasAnswered}
                                onClick={() =>
                                    selectAnswer(index)
                                }
                                style={{
                                    ...styles.option,
                                    ...(isSelected
                                        ? styles.optionSelected
                                        : {}),
                                    ...(isCorrectOption
                                        ? styles.optionCorrect
                                        : {}),
                                    ...(isWrongSelected
                                        ? styles.optionWrong
                                        : {}),
                                }}
                            >
                                <div
                                    style={
                                        styles.optionLeft
                                    }
                                >
                                    <div
                                        style={{
                                            ...styles.optionLetter,
                                            ...(isSelected
                                                ? styles.optionLetterSelected
                                                : {}),
                                            ...(isCorrectOption
                                                ? styles.optionLetterCorrect
                                                : {}),
                                            ...(isWrongSelected
                                                ? styles.optionLetterWrong
                                                : {}),
                                        }}
                                    >
                                        {String.fromCharCode(
                                            65 + index
                                        )}
                                    </div>

                                    <span
                                        style={
                                            styles.optionText
                                        }
                                    >
                                        {String(option)}
                                    </span>
                                </div>

                                <div>
                                    {isCorrectOption ? (
                                        <CheckCircle2
                                            size={21}
                                        />
                                    ) : isWrongSelected ? (
                                        <XCircle
                                            size={21}
                                        />
                                    ) : isSelected ? (
                                        <CheckCircle2
                                            size={21}
                                        />
                                    ) : (
                                        <Circle
                                            size={21}
                                        />
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* SUBMIT */}
                <div style={styles.submitRow}>
                    <div style={styles.statusArea}>
                        {opponentAnswered && (
                            <div
                                style={
                                    styles.opponentStatus
                                }
                            >
                                <Swords size={16} />
                                Opponent has answered
                            </div>
                        )}

                        {!hasAnswered && (
                            <div
                                style={
                                    styles.waitingText
                                }
                            >
                                Select an option and submit
                                your answer.
                            </div>
                        )}

                        {hasAnswered && (
                            <div
                                style={
                                    isCorrect
                                        ? styles.correctStatus
                                        : styles.wrongStatus
                                }
                            >
                                {isCorrect ? (
                                    <CheckCircle2
                                        size={17}
                                    />
                                ) : (
                                    <XCircle size={17} />
                                )}

                                {isCorrect
                                    ? "Correct answer"
                                    : "Answer submitted"}
                            </div>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={
                            hasAnswered ||
                            selectedAnswer ===
                                null ||
                            selectedAnswer ===
                                undefined
                        }
                        style={{
                            ...styles.submitButton,
                            ...(hasAnswered
                                ? styles.submitDisabled
                                : {}),
                        }}
                    >
                        <Send size={18} />

                        {hasAnswered
                            ? "Submitted"
                            : "Submit Answer"}
                    </button>
                </div>
            </section>

            {/* =================================================
                RIGHT SIDE BATTLE INFO
            ================================================== */}
            <aside style={styles.sidebar}>
                {/* TIMER CARD */}
                <div style={styles.timerCard}>
                    <div style={styles.timerHeader}>
                        <div
                            style={
                                styles.timerIcon
                            }
                        >
                            <Timer size={18} />
                        </div>

                        <span>
                            TIME LEFT
                        </span>
                    </div>

                    <div
                        style={{
                            ...styles.timerValue,
                            ...(timeLeft <= 10
                                ? styles.timerDanger
                                : {}),
                        }}
                    >
                        {String(
                            Math.max(0, timeLeft)
                        ).padStart(2, "0")}
                        <span> sec</span>
                    </div>

                    <div style={styles.timerBar}>
                        <div
                            style={{
                                ...styles.timerBarFill,
                                width: `${Math.max(
                                    0,
                                    Math.min(
                                        100,
                                        (timeLeft /
                                            30) *
                                            100
                                    )
                                )}%`,
                            }}
                        />
                    </div>
                </div>

                {/* BATTLE STATUS */}
                <div style={styles.infoCard}>
                    <div style={styles.infoTitle}>
                        <Swords size={17} />
                        Battle Status
                    </div>

                    <div style={styles.infoItem}>
                        <span>Your answer</span>

                        <strong>
                            {hasAnswered
                                ? "Submitted"
                                : "Pending"}
                        </strong>
                    </div>

                    <div style={styles.infoItem}>
                        <span>Opponent</span>

                        <strong>
                            {opponentAnswered
                                ? "Answered"
                                : "Thinking"}
                        </strong>
                    </div>
                </div>

                {/* SECURITY */}
                <div style={styles.secureCard}>
                    <ShieldCheck size={19} />

                    <div>
                        <div
                            style={
                                styles.secureTitle
                            }
                        >
                            Battle Mode
                        </div>

                        <div
                            style={
                                styles.secureText
                            }
                        >
                            Answers are evaluated by
                            the Battle Arena server.
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
}

const styles = {
    wrapper: {
        width: "100%",
        height: "100%",
        minHeight: 0,
        display: "grid",
        gridTemplateColumns:
            "minmax(0, 1fr) 300px",
        overflow: "hidden",
    },

    questionSection: {
        minWidth: 0,
        overflowY: "auto",
        padding: "38px 48px",
        borderRight:
            "1px solid rgba(148,163,184,0.12)",
        background:
            "linear-gradient(180deg,rgba(15,23,42,0.72),rgba(2,6,23,0.9))",
    },

    metaRow: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        marginBottom: "18px",
        flexWrap: "wrap",
    },

    badge: {
        padding: "5px 10px",
        borderRadius: "7px",
        fontSize: "11px",
        fontWeight: 900,
        letterSpacing: "0.7px",
        background:
            "rgba(59,130,246,0.14)",
        border:
            "1px solid rgba(59,130,246,0.3)",
        color: "#60a5fa",
    },

    meta: {
        color: "#94a3b8",
        fontSize: "12px",
        fontWeight: 700,
    },

    separator: {
        color: "#475569",
    },

    questionNumber: {
        color: "#64748b",
        fontSize: "13px",
        fontWeight: 800,
        marginBottom: "10px",
    },

    question: {
        margin: 0,
        maxWidth: "1000px",
        fontSize: "30px",
        lineHeight: 1.4,
        fontWeight: 800,
        color: "#f8fafc",
    },

    optionsGrid: {
        marginTop: "34px",
        display: "grid",
        gridTemplateColumns:
            "repeat(2,minmax(0,1fr))",
        gap: "14px",
        maxWidth: "1100px",
    },

    option: {
        minHeight: "76px",
        padding: "16px 18px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "15px",
        textAlign: "left",
        borderRadius: "14px",
        border:
            "1px solid rgba(148,163,184,0.18)",
        background:
            "rgba(15,23,42,0.72)",
        color: "#e2e8f0",
        cursor: "pointer",
        transition:
            "all 0.2s ease",
    },

    optionSelected: {
        borderColor:
            "rgba(96,165,250,0.7)",
        background:
            "rgba(37,99,235,0.13)",
        boxShadow:
            "0 0 0 1px rgba(59,130,246,0.18)",
    },

    optionCorrect: {
        borderColor:
            "rgba(34,197,94,0.65)",
        background:
            "rgba(34,197,94,0.12)",
        color: "#bbf7d0",
    },

    optionWrong: {
        borderColor:
            "rgba(239,68,68,0.65)",
        background:
            "rgba(239,68,68,0.1)",
        color: "#fecaca",
    },

    optionLeft: {
        display: "flex",
        alignItems: "center",
        gap: "14px",
        minWidth: 0,
    },

    optionLetter: {
        width: "36px",
        height: "36px",
        minWidth: "36px",
        borderRadius: "9px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
            "rgba(51,65,85,0.8)",
        color: "#cbd5e1",
        fontWeight: 900,
        fontSize: "13px",
    },

    optionLetterSelected: {
        background: "#2563eb",
        color: "#fff",
    },

    optionLetterCorrect: {
        background: "#16a34a",
        color: "#fff",
    },

    optionLetterWrong: {
        background: "#dc2626",
        color: "#fff",
    },

    optionText: {
        fontSize: "14px",
        lineHeight: 1.5,
        fontWeight: 650,
    },

    submitRow: {
        marginTop: "30px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "20px",
        maxWidth: "1100px",
    },

    statusArea: {
        minHeight: "42px",
        display: "flex",
        alignItems: "center",
    },

    opponentStatus: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        color: "#fbbf24",
        fontSize: "12px",
        fontWeight: 800,
    },

    waitingText: {
        color: "#64748b",
        fontSize: "12px",
    },

    correctStatus: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        color: "#4ade80",
        fontSize: "13px",
        fontWeight: 800,
    },

    wrongStatus: {
        display: "flex",
        alignItems: "center",
        gap: "7px",
        color: "#f87171",
        fontSize: "13px",
        fontWeight: 800,
    },

    submitButton: {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "9px",
        minWidth: "170px",
        padding: "13px 20px",
        border: 0,
        borderRadius: "11px",
        background:
            "linear-gradient(135deg,#2563eb,#7c3aed)",
        color: "#fff",
        fontSize: "13px",
        fontWeight: 900,
        cursor: "pointer",
        boxShadow:
            "0 10px 30px rgba(37,99,235,0.25)",
    },

    submitDisabled: {
        opacity: 0.55,
        cursor: "not-allowed",
        boxShadow: "none",
    },

    sidebar: {
        minWidth: 0,
        overflowY: "auto",
        padding: "24px",
        background:
            "rgba(2,6,23,0.65)",
    },

    timerCard: {
        padding: "20px",
        borderRadius: "16px",
        background:
            "rgba(15,23,42,0.78)",
        border:
            "1px solid rgba(148,163,184,0.15)",
    },

    timerHeader: {
        display: "flex",
        alignItems: "center",
        gap: "9px",
        color: "#94a3b8",
        fontSize: "11px",
        fontWeight: 900,
        letterSpacing: "1px",
    },

    timerIcon: {
        width: "34px",
        height: "34px",
        borderRadius: "9px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
            "rgba(59,130,246,0.12)",
        color: "#60a5fa",
    },

    timerValue: {
        marginTop: "17px",
        fontSize: "42px",
        lineHeight: 1,
        fontWeight: 950,
        fontVariantNumeric: "tabular-nums",
        color: "#f8fafc",
    },

    timerValueSpan: {
        fontSize: "13px",
    },

    timerDanger: {
        color: "#f87171",
    },

    timerBar: {
        height: "5px",
        marginTop: "17px",
        borderRadius: "999px",
        overflow: "hidden",
        background: "#1e293b",
    },

    timerBarFill: {
        height: "100%",
        borderRadius: "999px",
        background:
            "linear-gradient(90deg,#22c55e,#eab308,#ef4444)",
        transition: "width 1s linear",
    },

    infoCard: {
        marginTop: "16px",
        padding: "20px",
        borderRadius: "16px",
        background:
            "rgba(15,23,42,0.72)",
        border:
            "1px solid rgba(148,163,184,0.15)",
    },

    infoTitle: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "13px",
        fontWeight: 900,
        marginBottom: "18px",
    },

    infoItem: {
        display: "flex",
        justifyContent: "space-between",
        padding: "10px 0",
        borderBottom:
            "1px solid rgba(148,163,184,0.08)",
        color: "#64748b",
        fontSize: "12px",
    },

    secureCard: {
        marginTop: "16px",
        display: "flex",
        gap: "10px",
        padding: "16px",
        borderRadius: "14px",
        color: "#60a5fa",
        background:
            "rgba(37,99,235,0.08)",
        border:
            "1px solid rgba(37,99,235,0.18)",
    },

    secureTitle: {
        color: "#bfdbfe",
        fontSize: "12px",
        fontWeight: 900,
    },

    secureText: {
        marginTop: "4px",
        color: "#64748b",
        fontSize: "10px",
        lineHeight: 1.5,
    },
};