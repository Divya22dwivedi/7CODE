import socket from "../../utils/socket";

const createQuestionActions = (set, get) => ({
    /* ============================================================
       ❓ START QUESTION
    ============================================================ */

    startQuestion: (questionData) => {
        if (!questionData) {
            console.warn(
                "⚠️ startQuestion called without question"
            );

            return;
        }

        const question =
            questionData?.question ??
            questionData;

        const questionType =
            questionData?.questionType ??
            questionData?.questionModel ??
            question?.questionType ??
            question?.questionModel;

        const duration =
            Number(
                questionData?.duration ??
                question?.duration ??
                30
            );

        set({
            phase: "question",

            currentQuestion: {
                ...questionData,

                question,

                questionType,
            },

            selectedAnswer: null,

            submittedCode: "",

            hasAnswered: false,

            opponentAnswered: false,

            correctAnswer: null,

            questionResult: null,

            questionStartTime:
                questionData?.questionStartTime
                    ? Number(
                        questionData.questionStartTime
                    )
                    : Date.now(),

            questionDuration:
                duration,

            timeLeft:
                duration,
        });
    },

    /* ============================================================
       ▶️ START CURRENT BUNDLE QUESTION
    ============================================================ */

    startCurrentQuestion: () => {
        const {
            questions,
            questionIndex,
        } = get();

        const question =
            questions?.[questionIndex];

        if (!question) {
            console.error(
                "❌ No question available at index:",
                questionIndex
            );

            return;
        }

        get().startQuestion(
            question
        );
    },

    /* ============================================================
       🧠 MCQ SELECT
    ============================================================ */

    selectAnswer: (index) => {
        const {
            hasAnswered,
            currentQuestion,
        } = get();

        if (hasAnswered) {
            return;
        }

        const questionType =
            currentQuestion?.questionType ??
            currentQuestion?.questionModel;

        if (
            questionType !==
            "MCQ"
        ) {
            return;
        }

        set({
            selectedAnswer:
                index,
        });
    },

    /* ============================================================
       💻 DSA CODE CHANGE
    ============================================================ */

    setSubmittedCode: (code) => {
        if (get().hasAnswered) {
            return;
        }

        set({
            submittedCode:
                code ?? "",
        });
    },

    /* ============================================================
       📤 SUBMIT ANSWER
    ============================================================ */

    submitAnswer: () => {
        const {
            hasAnswered,
            roomId,
            matchId,
            currentQuestion,
            selectedAnswer,
            submittedCode,
            questionIndex,
            bundleId,
        } = get();

        if (hasAnswered) {
            return;
        }

        if (!roomId) {
            console.error(
                "❌ Cannot submit: roomId missing"
            );

            return;
        }

        const questionType =
            currentQuestion?.questionType ??
            currentQuestion?.questionModel;

        /* ========================================================
           MCQ
        ======================================================== */

        if (
            questionType ===
            "MCQ"
        ) {
            if (
                selectedAnswer === null ||
                selectedAnswer === undefined
            ) {
                return;
            }

            set({
                hasAnswered:
                    true,
            });

            socket.emit(
                "submit-answer",
                {
                    roomId,

                    matchId,

                    bundleId,

                    questionIndex,

                    questionType:
                        "MCQ",

                    answer:
                        selectedAnswer,
                }
            );

            return;
        }

        /* ========================================================
           DSA
        ======================================================== */

        if (
            questionType ===
            "DSA"
        ) {
            if (
                !submittedCode ||
                !submittedCode.trim()
            ) {
                return;
            }

            set({
                hasAnswered:
                    true,
            });

            socket.emit(
                "submit-answer",
                {
                    roomId,

                    matchId,

                    bundleId,

                    questionIndex,

                    questionType:
                        "DSA",

                    code:
                        submittedCode,
                }
            );

            return;
        }

        console.error(
            "❌ Unsupported question type:",
            questionType
        );
    },

    /* ============================================================
       ⏭️ NEXT QUESTION
    ============================================================ */

    nextQuestion: async () => {
        const {
            questionIndex,
            totalQuestions,
            questions,
        } = get();

        const nextIndex =
            questionIndex + 1;

        /* ========================================================
           BUNDLE FINISHED
        ======================================================== */

        if (
            nextIndex >=
            totalQuestions
        ) {
            set({
                phase: "finished",

                currentQuestion:
                    null,

                timeLeft: 0,

                questionStartTime:
                    null,
            });

            await get()
                .completeCurrentBundle();

            return;
        }

        /* ========================================================
           NEXT QUESTION
        ======================================================== */

        const nextQuestion =
            questions[nextIndex];

        set({
            questionIndex:
                nextIndex,

            phase: "countdown",

            currentQuestion:
                null,

            selectedAnswer:
                null,

            submittedCode: "",

            hasAnswered:
                false,

            opponentAnswered:
                false,

            correctAnswer:
                null,

            questionResult:
                null,

            questionStartTime:
                Date.now(),

            questionDuration:
                3,

            timeLeft:
                3,
        });

        if (nextQuestion) {
            setTimeout(() => {
                const state =
                    get();

                if (
                    state.phase ===
                    "countdown"
                ) {
                    state.startQuestion(
                        nextQuestion
                    );
                }
            }, 3000);
        }
    },

    /* ============================================================
       ⏳ TIMER
    ============================================================ */

    tickTimer: () => {
        const {
            questionStartTime,
            questionDuration,
            phase,
            hasAnswered,
        } = get();

        if (
            !questionStartTime ||
            phase !== "question"
        ) {
            return;
        }

        const elapsed =
            Math.floor(
                (
                    Date.now() -
                    questionStartTime
                ) / 1000
            );

        const remaining =
            Math.max(
                0,
                questionDuration -
                elapsed
            );

        if (
            remaining <= 0
        ) {
            set({
                timeLeft:
                    0,
            });

            if (
                !hasAnswered
            ) {
                get().submitAnswer();
            }

            return;
        }

        set({
            timeLeft:
                remaining,
        });
    },
});

export default createQuestionActions;