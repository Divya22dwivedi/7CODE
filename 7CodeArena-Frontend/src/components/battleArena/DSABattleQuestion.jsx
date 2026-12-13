import { useEffect, useMemo, useState } from "react";
import Editor from "@monaco-editor/react";

import {
    Code2,
    Play,
    Send,
    Terminal,
    CheckCircle2,
    Clock3,
    Swords,
    ChevronDown,
    AlertCircle,
} from "lucide-react";

import axiosClient from "../../utils/axiosClient";
import useGameStore from "../../zustandstore/useGameStore";

export default function DSABattleQuestion({
    question,
    questionIndex = 0,
    totalQuestions = 0,
    timeLeft = 0,
    hasAnswered = false,
    opponentAnswered = false,
}) {
    const setSubmittedCode = useGameStore(
        (state) => state.setSubmittedCode
    );

    const submitAnswer = useGameStore(
        (state) => state.submitAnswer
    );

    const existingSubmittedCode = useGameStore(
        (state) => state.submittedCode
    );

    const [language, setLanguage] =
        useState("cpp");

    const [codeMap, setCodeMap] = useState({
        cpp: "",
        java: "",
    });

    const [running, setRunning] = useState(false);
    const [runResult, setRunResult] = useState(null);
    const [runError, setRunError] = useState("");

    /**
     * ---------------------------------------------------------
     * PROBLEM ID
     * ---------------------------------------------------------
     */
    const problemId = useMemo(() => {
        if (!question) return null;

        return (
            question._id ||
            question.id ||
            question.problemId ||
            null
        );
    }, [question]);

    /**
     * ---------------------------------------------------------
     * PROBLEM DATA
     * ---------------------------------------------------------
     */
    const title =
        question?.title ||
        question?.name ||
        "DSA Problem";

    const description =
        question?.description ||
        question?.problemStatement ||
        question?.statement ||
        "Problem description unavailable.";

    const difficulty =
        question?.difficulty || "Medium";

    const tags =
        question?.tags ||
        question?.topics ||
        [];

    const constraints = Array.isArray(question?.constraints)
    ? question.constraints
    : question?.constraints
        ? [question.constraints]
        : [];

    const examples =
        question?.examples ||
        question?.sampleTestCases ||
        [];

    /**
     * ---------------------------------------------------------
     * INITIAL CODE
     * ---------------------------------------------------------
     */
    useEffect(() => {
        if (!question) return;

        const startCode =
            question.startCode ||
            question.startCodes ||
            [];

        let cppCode = "";
        let javaCode = "";

        if (Array.isArray(startCode)) {
            const cpp = startCode.find(
                (item) =>
                    String(
                        item?.language || ""
                    ).toLowerCase() === "cpp" ||
                    String(
                        item?.language || ""
                    ).toLowerCase() ===
                        "c++"
            );

            const java = startCode.find(
                (item) =>
                    String(
                        item?.language || ""
                    ).toLowerCase() === "java"
            );

            cppCode =
                cpp?.initialCode ||
                cpp?.code ||
                "";

            javaCode =
                java?.initialCode ||
                java?.code ||
                "";
        }

        setCodeMap((prev) => ({
            cpp:
                prev.cpp ||
                cppCode ||
                getDefaultCode("cpp"),
            java:
                prev.java ||
                javaCode ||
                getDefaultCode("java"),
        }));
    }, [question]);

    /**
     * ---------------------------------------------------------
     * LOCAL STORAGE
     * ---------------------------------------------------------
     */
    useEffect(() => {
        if (!problemId) return;

        try {
            const saved = localStorage.getItem(
                `battle-code-${problemId}`
            );

            if (!saved) return;

            const parsed = JSON.parse(saved);

            if (
                parsed &&
                typeof parsed === "object"
            ) {
                setCodeMap((prev) => ({
                    ...prev,
                    ...parsed,
                }));
            }
        } catch (error) {
            console.error(
                "Failed to restore battle code:",
                error
            );
        }
    }, [problemId]);

    useEffect(() => {
        if (!problemId) return;

        try {
            localStorage.setItem(
                `battle-code-${problemId}`,
                JSON.stringify(codeMap)
            );
        } catch (error) {
            console.error(
                "Failed to save battle code:",
                error
            );
        }
    }, [codeMap, problemId]);

    /**
     * ---------------------------------------------------------
     * CURRENT CODE
     * ---------------------------------------------------------
     */
    const currentCode =
        codeMap[language] || "";

    const updateCode = (value) => {
        setCodeMap((prev) => ({
            ...prev,
            [language]: value || "",
        }));
    };

    /**
     * ---------------------------------------------------------
     * RUN CODE
     *
     * This does NOT submit the battle answer.
     * It is only for local test/run feedback.
     * ---------------------------------------------------------
     */
    const handleRun = async () => {
        if (!problemId || !currentCode.trim()) {
            return;
        }

        setRunning(true);
        setRunResult(null);
        setRunError("");

        try {
            const response =
                await axiosClient.post(
                    `/submission/run/${problemId}`,
                    {
                        code: currentCode,
                        language,
                    }
                );

            setRunResult(
                response?.data || {
                    message:
                        "Code executed successfully.",
                }
            );
        } catch (error) {
            console.error(
                "Battle code run error:",
                error
            );

            setRunError(
                error?.response?.data?.message ||
                    "Failed to run code."
            );
        } finally {
            setRunning(false);
        }
    };

    /**
     * ---------------------------------------------------------
     * BATTLE SUBMIT
     *
     * IMPORTANT:
     * No normal /submission/submit/:problemId here.
     *
     * Battle answer goes through Zustand/socket.
     * ---------------------------------------------------------
     */
    const handleBattleSubmit = () => {
        if (hasAnswered) return;

        if (!currentCode.trim()) {
            setRunError(
                "Please write some code before submitting."
            );
            return;
        }

        setSubmittedCode(currentCode);

        /**
         * Zustand submitAnswer() will send:
         *
         * {
         *   questionType: "DSA",
         *   code: currentCode,
         *   ...
         * }
         *
         * through the Battle socket.
         */
        submitAnswer();
    };

    const languageLabel =
        language === "cpp"
            ? "C++"
            : "Java";

    return (
        <div style={styles.wrapper}>
            {/* =================================================
                LEFT: PROBLEM DESCRIPTION
            ================================================== */}
            <section style={styles.problemPanel}>
                <div style={styles.problemHeader}>
                    <div style={styles.problemType}>
                        <Code2 size={17} />
                        DSA PROBLEM
                    </div>

                    <div
                        style={styles.questionProgress}
                    >
                        {questionIndex + 1} /{" "}
                        {totalQuestions || "-"}
                    </div>
                </div>

                <div style={styles.problemScroll}>
                    {/* TITLE */}
                    <h1 style={styles.title}>
                        {title}
                    </h1>

                    {/* META */}
                    <div style={styles.metaRow}>
                        <span
                            style={
                                styles.difficulty
                            }
                        >
                            {difficulty}
                        </span>

                        {tags.map(
                            (tag, index) => (
                                <span
                                    key={`${tag}-${index}`}
                                    style={
                                        styles.tag
                                    }
                                >
                                    {String(tag)}
                                </span>
                            )
                        )}
                    </div>

                    {/* DESCRIPTION */}
                    <ProblemSection
                        title="Problem Description"
                    >
                        <div
                            style={
                                styles.description
                            }
                        >
                            {renderText(description)}
                        </div>
                    </ProblemSection>

                    {/* CONSTRAINTS */}
                    {constraints.length > 0 && (
                        <ProblemSection title="Constraints">
                            <ul
                                style={
                                    styles.constraintList
                                }
                            >
                                {constraints.map(
                                    (
                                        item,
                                        index
                                    ) => (
                                        <li
                                            key={
                                                index
                                            }
                                        >
                                            {String(
                                                item
                                            )}
                                        </li>
                                    )
                                )}
                            </ul>
                        </ProblemSection>
                    )}

                    {/* EXAMPLES */}
                    {examples.length > 0 && (
                        <ProblemSection title="Examples">
                            {examples.map(
                                (
                                    example,
                                    index
                                ) => (
                                    <div
                                        key={
                                            index
                                        }
                                        style={
                                            styles.example
                                        }
                                    >
                                        <div
                                            style={
                                                styles.exampleTitle
                                            }
                                        >
                                            Example{" "}
                                            {index +
                                                1}
                                        </div>

                                        {example?.input !==
                                            undefined && (
                                            <div
                                                style={
                                                    styles.exampleLine
                                                }
                                            >
                                                <strong>
                                                    Input:
                                                </strong>{" "}
                                                <code>
                                                    {String(
                                                        example.input
                                                    )}
                                                </code>
                                            </div>
                                        )}

                                        {example?.output !==
                                            undefined && (
                                            <div
                                                style={
                                                    styles.exampleLine
                                                }
                                            >
                                                <strong>
                                                    Output:
                                                </strong>{" "}
                                                <code>
                                                    {String(
                                                        example.output
                                                    )}
                                                </code>
                                            </div>
                                        )}

                                        {example?.explanation && (
                                            <div
                                                style={
                                                    styles.exampleExplanation
                                                }
                                            >
                                                {
                                                    example.explanation
                                                }
                                            </div>
                                        )}
                                    </div>
                                )
                            )}
                        </ProblemSection>
                    )}
                </div>
            </section>

            {/* =================================================
                RIGHT: CODE EDITOR
            ================================================== */}
            <section style={styles.editorPanel}>
                {/* EDITOR HEADER */}
                <div style={styles.editorHeader}>
                    <div style={styles.editorHeaderLeft}>
                        <Terminal size={17} />

                        <span>
                            Code Editor
                        </span>
                    </div>

                    <div
                        style={
                            styles.editorActions
                        }
                    >
                        {/* LANGUAGE */}
                        <div
                            style={
                                styles.languageWrapper
                            }
                        >
                            <select
                                value={language}
                                onChange={(e) =>
                                    setLanguage(
                                        e.target
                                            .value
                                    )
                                }
                                style={
                                    styles.languageSelect
                                }
                                disabled={
                                    hasAnswered
                                }
                            >
                                <option value="cpp">
                                    C++
                                </option>

                                <option value="java">
                                    Java
                                </option>
                            </select>

                            <ChevronDown
                                size={15}
                                style={
                                    styles.selectIcon
                                }
                            />
                        </div>

                        {/* RUN */}
                        <button
                            type="button"
                            onClick={handleRun}
                            disabled={
                                running ||
                                hasAnswered
                            }
                            style={
                                styles.runButton
                            }
                        >
                            <Play size={15} />

                            {running
                                ? "Running..."
                                : "Run"}
                        </button>

                        {/* BATTLE SUBMIT */}
                        <button
                            type="button"
                            onClick={
                                handleBattleSubmit
                            }
                            disabled={
                                hasAnswered ||
                                !currentCode.trim()
                            }
                            style={{
                                ...styles.submitButton,
                                ...(hasAnswered
                                    ? styles.disabledButton
                                    : {}),
                            }}
                        >
                            {hasAnswered ? (
                                <CheckCircle2
                                    size={16}
                                />
                            ) : (
                                <Send size={16} />
                            )}

                            {hasAnswered
                                ? "Submitted"
                                : "Submit Battle"}
                        </button>
                    </div>
                </div>

                {/* TIMER / OPPONENT BAR */}
                <div style={styles.editorStatusBar}>
                    <div style={styles.statusLeft}>
                        <Clock3 size={15} />

                        <span>
                            {Math.max(
                                0,
                                timeLeft
                            )}
                            s remaining
                        </span>
                    </div>

                    <div style={styles.statusCenter}>
                        <Swords size={15} />

                        <span>
                            {opponentAnswered
                                ? "Opponent submitted"
                                : "Opponent is solving"}
                        </span>
                    </div>

                    <div style={styles.statusRight}>
                        {languageLabel}
                    </div>
                </div>

                {/* MONACO */}
                <div style={styles.editorContainer}>
                    <Editor
                        height="100%"
                        width="100%"
                        language={
                            language === "cpp"
                                ? "cpp"
                                : "java"
                        }
                        theme="vs-dark"
                        value={currentCode}
                        onChange={updateCode}
                        options={{
                            fontSize: 14,
                            minimap: {
                                enabled: false,
                            },
                            automaticLayout: true,
                            wordWrap: "on",
                            padding: {
                                top: 15,
                            },
                            scrollBeyondLastLine:
                                false,
                            tabSize: 4,
                            readOnly:
                                hasAnswered,
                            suggestOnTriggerCharacters:
                                true,
                            quickSuggestions: true,
                            formatOnPaste: true,
                            formatOnType: true,
                        }}
                    />
                </div>

                {/* RUN RESULT */}
                {(runResult || runError) && (
                    <div
                        style={
                            styles.resultPanel
                        }
                    >
                        <div
                            style={
                                styles.resultHeader
                            }
                        >
                            {runError ? (
                                <AlertCircle
                                    size={17}
                                />
                            ) : (
                                <CheckCircle2
                                    size={17}
                                />
                            )}

                            <span>
                                {runError
                                    ? "Execution Error"
                                    : "Run Result"}
                            </span>
                        </div>

                        <pre
                            style={
                                styles.resultContent
                            }
                        >
                            {runError
                                ? runError
                                : formatResult(
                                      runResult
                                  )}
                        </pre>
                    </div>
                )}
            </section>
        </div>
    );
}

/* =============================================================
   SMALL COMPONENTS
============================================================= */

function ProblemSection({ title, children }) {
    return (
        <section style={styles.section}>
            <h2 style={styles.sectionTitle}>
                {title}
            </h2>

            {children}
        </section>
    );
}

/* =============================================================
   HELPERS
============================================================= */

function renderText(value) {
    if (Array.isArray(value)) {
        return value.map((item, index) => (
            <p key={index}>
                {String(item)}
            </p>
        ));
    }

    return String(value);
}

function formatResult(result) {
    if (!result) return "";

    if (typeof result === "string") {
        return result;
    }

    if (result.output) {
        return String(result.output);
    }

    if (result.message) {
        return String(result.message);
    }

    try {
        return JSON.stringify(
            result,
            null,
            2
        );
    } catch {
        return String(result);
    }
}

function getDefaultCode(language) {
    if (language === "java") {
        return `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // Write your solution here
    }
}`;
    }

    return `#include <bits/stdc++.h>
using namespace std;

int main() {
    // Write your solution here

    return 0;
}`;
}

/* =============================================================
   STYLES
============================================================= */

const styles = {
    wrapper: {
        width: "100%",
        height: "100%",
        minHeight: 0,
        display: "grid",
        gridTemplateColumns:
            "minmax(380px, 42%) minmax(0, 58%)",
        background: "#020617",
        overflow: "hidden",
    },

    /* ---------------------------------------------------------
       PROBLEM
    --------------------------------------------------------- */

    problemPanel: {
        minWidth: 0,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        borderRight:
            "1px solid rgba(148,163,184,0.14)",
        background:
            "linear-gradient(180deg,#0f172a,#020617)",
    },

    problemHeader: {
        height: "54px",
        minHeight: "54px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        borderBottom:
            "1px solid rgba(148,163,184,0.12)",
        background:
            "rgba(15,23,42,0.92)",
    },

    problemType: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "11px",
        fontWeight: 900,
        letterSpacing: "0.8px",
        color: "#60a5fa",
    },

    questionProgress: {
        color: "#64748b",
        fontSize: "12px",
        fontWeight: 800,
    },

    problemScroll: {
        flex: 1,
        minHeight: 0,
        overflowY: "auto",
        padding: "28px 28px 50px",
    },

    title: {
        margin: 0,
        fontSize: "25px",
        lineHeight: 1.3,
        fontWeight: 900,
        color: "#f8fafc",
    },

    metaRow: {
        marginTop: "15px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        flexWrap: "wrap",
    },

    difficulty: {
        padding: "5px 9px",
        borderRadius: "6px",
        background:
            "rgba(168,85,247,0.12)",
        border:
            "1px solid rgba(168,85,247,0.25)",
        color: "#c084fc",
        fontSize: "10px",
        fontWeight: 900,
    },

    tag: {
        padding: "5px 9px",
        borderRadius: "6px",
        background:
            "rgba(51,65,85,0.5)",
        color: "#94a3b8",
        fontSize: "10px",
        fontWeight: 700,
    },

    section: {
        marginTop: "30px",
    },

    sectionTitle: {
        margin: "0 0 12px",
        fontSize: "15px",
        fontWeight: 900,
        color: "#e2e8f0",
    },

    description: {
        color: "#cbd5e1",
        fontSize: "13px",
        lineHeight: 1.8,
        whiteSpace: "pre-wrap",
    },

    constraintList: {
        margin: 0,
        paddingLeft: "20px",
        color: "#94a3b8",
        fontSize: "12px",
        lineHeight: 1.9,
    },

    example: {
        marginBottom: "14px",
        padding: "14px",
        borderRadius: "10px",
        background:
            "rgba(15,23,42,0.8)",
        border:
            "1px solid rgba(148,163,184,0.12)",
    },

    exampleTitle: {
        marginBottom: "10px",
        fontSize: "12px",
        fontWeight: 900,
        color: "#f8fafc",
    },

    exampleLine: {
        marginTop: "6px",
        color: "#94a3b8",
        fontSize: "12px",
        lineHeight: 1.6,
    },

    exampleExplanation: {
        marginTop: "10px",
        color: "#64748b",
        fontSize: "11px",
        lineHeight: 1.6,
    },

    /* ---------------------------------------------------------
       EDITOR
    --------------------------------------------------------- */

    editorPanel: {
        minWidth: 0,
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        background: "#0b1120",
        overflow: "hidden",
    },

    editorHeader: {
        height: "54px",
        minHeight: "54px",
        padding: "0 15px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "15px",
        borderBottom:
            "1px solid rgba(148,163,184,0.12)",
        background: "#0f172a",
    },

    editorHeaderLeft: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        color: "#cbd5e1",
        fontSize: "12px",
        fontWeight: 800,
    },

    editorActions: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
    },

    languageWrapper: {
        position: "relative",
    },

    languageSelect: {
        appearance: "none",
        minWidth: "88px",
        padding: "8px 30px 8px 11px",
        borderRadius: "8px",
        border:
            "1px solid rgba(148,163,184,0.18)",
        background: "#111827",
        color: "#e2e8f0",
        fontSize: "11px",
        fontWeight: 800,
        outline: "none",
        cursor: "pointer",
    },

    selectIcon: {
        position: "absolute",
        right: "8px",
        top: "50%",
        transform: "translateY(-50%)",
        pointerEvents: "none",
        color: "#64748b",
    },

    runButton: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "9px 13px",
        borderRadius: "8px",
        border:
            "1px solid rgba(148,163,184,0.2)",
        background:
            "rgba(51,65,85,0.45)",
        color: "#cbd5e1",
        fontSize: "11px",
        fontWeight: 900,
        cursor: "pointer",
    },

    submitButton: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
        padding: "9px 14px",
        border: 0,
        borderRadius: "8px",
        background:
            "linear-gradient(135deg,#2563eb,#7c3aed)",
        color: "#fff",
        fontSize: "11px",
        fontWeight: 900,
        cursor: "pointer",
        boxShadow:
            "0 6px 20px rgba(37,99,235,0.25)",
    },

    disabledButton: {
        opacity: 0.55,
        cursor: "not-allowed",
        boxShadow: "none",
    },

    editorStatusBar: {
        height: "34px",
        minHeight: "34px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 14px",
        borderBottom:
            "1px solid rgba(148,163,184,0.1)",
        background: "#080d19",
        color: "#64748b",
        fontSize: "10px",
        fontWeight: 700,
    },

    statusLeft: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
    },

    statusCenter: {
        display: "flex",
        alignItems: "center",
        gap: "6px",
    },

    statusRight: {
        color: "#94a3b8",
    },

    editorContainer: {
        flex: 1,
        minHeight: 0,
        overflow: "hidden",
    },

    resultPanel: {
        maxHeight: "150px",
        minHeight: "90px",
        overflowY: "auto",
        borderTop:
            "1px solid rgba(148,163,184,0.12)",
        background: "#020617",
    },

    resultHeader: {
        height: "36px",
        display: "flex",
        alignItems: "center",
        gap: "7px",
        padding: "0 14px",
        borderBottom:
            "1px solid rgba(148,163,184,0.1)",
        color: "#94a3b8",
        fontSize: "11px",
        fontWeight: 900,
    },

    resultContent: {
        margin: 0,
        padding: "12px 14px",
        color: "#cbd5e1",
        fontSize: "11px",
        lineHeight: 1.6,
        whiteSpace: "pre-wrap",
        fontFamily:
            "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    },
};