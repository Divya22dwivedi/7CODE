import socket from "../../utils/socket";

const createSocketActions = (set, get) => ({
    /* ============================================================
       🔌 SOCKET LISTENERS
    ============================================================ */

    setupSocketListeners: () => {
        /* ========================================================
           ECONOMY
        ======================================================== */

        socket
            .off("update-coins")
            .on(
                "update-coins",
                ({ coins }) => {
                    set({
                        coins,
                    });
                }
            );

        socket
            .off("update-xp")
            .on(
                "update-xp",
                ({
                    experience,
                    level,
                    xpToNextLevel,
                }) => {
                    set({
                        experience,
                        level,
                        xpToNextLevel,
                    });
                }
            );

        socket
            .off("update-stats")
            .on(
                "update-stats",
                ({
                    gamesWon,
                    totalGames,
                    winStreak,
                }) => {
                    set({
                        gamesWon,
                        totalGames,
                        winStreak,
                    });
                }
            );

        socket
            .off("update-user")
            .on(
                "update-user",
                (data) => {
                    get().syncWithBackend(
                        data
                    );
                }
            );

        /* ========================================================
           MATCH FOUND
        ======================================================== */

        socket
            .off("match_found")
            .on(
                "match_found",
                (data) => {
                    console.log(
                        "⚔️ MATCH FOUND",
                        data
                    );

                    console.log(
                        "📦 MATCH FOUND BUNDLE:",
                        data?.bundle
                    );

                    const bundle =
                        data?.bundle ??
                        null;

                    const questions =
                        Array.isArray(
                            data?.questions
                        )
                            ? data.questions
                            : Array.isArray(
                                bundle?.questions
                            )
                                ? bundle.questions
                                : [];

                    set({
                        phase:
                            "countdown",

                        matchId:
                            data?.matchId ??
                            data?.roomId ??
                            null,

                        roomId:
                            data?.roomId ??
                            get().roomId ??
                            null,

                        opponent:
                            data?.opponent ??
                            null,

                        entryFee:
                            Number(
                                data?.entryFee ??
                                0
                            ),

                        bundle:
                            bundle
                                ? {
                                    ...bundle,
                                    questions,
                                }
                                : null,

                        bundleId:
                            bundle?._id ??
                            bundle?.id ??
                            null,

                        bundleNumber:
                            bundle?.bundleNumber ??
                            null,

                        bundleStage:
                            bundle?.stage ??
                            null,

                        questions,

                        questionIndex:
                            0,

                        totalQuestions:
                            questions.length,

                        currentQuestion:
                            null,

                        selectedAnswer:
                            null,

                        submittedCode:
                            "",

                        hasAnswered:
                            false,

                        opponentAnswered:
                            false,

                        questionResult:
                            null,

                        correctAnswer:
                            null,

                        questionStartTime:
                            Date.now(),

                        questionDuration:
                            3,

                        timeLeft:
                            3,

                        battleProgress:
                            data?.battleProgress ??
                            get().battleProgress ??
                            null,

                        bundleSelectionReason:
                            data?.bundleSelectionReason ??
                            data?.reason ??
                            null,
                    });

                    console.log(
                        "✅ STORE BUNDLE AFTER MATCH FOUND:",
                        bundle
                    );

                    console.log(
                        "✅ STORE QUESTIONS:",
                        questions
                    );
                }
            );

        /* ========================================================
           MATCH READY
        ======================================================== */

        socket
            .off("match_ready")
            .on(
                "match_ready",
                (data) => {
                    console.log(
                        "🔥 MATCH READY",
                        data
                    );

                    console.log(
                        "📦 MATCH READY RAW BUNDLE:",
                        data?.bundle
                    );

                    console.log(
                        "❓ MATCH READY QUESTIONS:",
                        data?.questions
                    );

                    /* ====================================================
                       1. EXISTING BUNDLE
                    ==================================================== */

                    const existingBundle =
                        get().bundle;

                    /* ====================================================
                       2. INCOMING BUNDLE
                    ==================================================== */

                    const incomingBundle =
                        data?.bundle ??
                        null;

                    /* ====================================================
                       3. QUESTIONS
                    ==================================================== */

                    const questions =
                        Array.isArray(
                            data?.questions
                        )
                            ? [
                                ...data.questions,
                            ].sort(
                                (a, b) =>
                                    Number(
                                        a?.order ??
                                        0
                                    ) -
                                    Number(
                                        b?.order ??
                                        0
                                    )
                            )
                            : Array.isArray(
                                incomingBundle?.questions
                            )
                                ? [
                                    ...incomingBundle.questions,
                                ].sort(
                                    (a, b) =>
                                        Number(
                                            a?.order ??
                                            0
                                        ) -
                                        Number(
                                            b?.order ??
                                            0
                                        )
                                )
                                : Array.isArray(
                                    existingBundle?.questions
                                )
                                    ? [
                                        ...existingBundle.questions,
                                    ].sort(
                                        (a, b) =>
                                            Number(
                                                a?.order ??
                                                0
                                            ) -
                                            Number(
                                                b?.order ??
                                                0
                                            )
                                    )
                                    : [];

                    /* ====================================================
                       4. NEVER DESTROY BUNDLE
                    ==================================================== */

                    const bundle =
                        incomingBundle ??
                        (
                            existingBundle
                                ? {
                                    ...existingBundle,
                                    questions,
                                }
                                : null
                        );

                    console.log(
                        "📦 FINAL MATCH BUNDLE:",
                        bundle
                    );

                    console.log(
                        "❓ FINAL MATCH QUESTIONS:",
                        questions
                    );

                    /* ====================================================
                       5. START MATCH
                    ==================================================== */

                    get().startMatch({
                        matchId:
                            data?.matchId ??
                            data?.roomId ??
                            get().matchId ??
                            null,

                        roomId:
                            data?.roomId ??
                            get().roomId ??
                            null,

                        opponent:
                            data?.opponent ??
                            get().opponent ??
                            null,

                        bundle,

                        questions,

                        entryFee:
                            data?.entryFee ??
                            get().entryFee ??
                            0,

                        battleProgress:
                            data?.battleProgress ??
                            get().battleProgress ??
                            null,

                        bundleSelectionReason:
                            data?.bundleSelectionReason ??
                            data?.reason ??
                            get().bundleSelectionReason ??
                            null,
                    });
                }
            );

        /* ========================================================
           START QUESTION
        ======================================================== */

        socket
            .off("start-question")
            .on(
                "start-question",
                (data) => {
                    console.log(
                        "❓ START QUESTION",
                        data
                    );

                    /* ==================================================
                       SERVER SENDS FULL QUESTION
                    ================================================== */

                    if (
                        data?.question
                    ) {
                        get().startQuestion({
                            ...data.question,

                            questionType:
                                data.questionType ??
                                data.question
                                    ?.questionType ??
                                data.question
                                    ?.questionModel,

                            duration:
                                data.duration ??
                                30,

                            questionStartTime:
                                data.questionStartTime ??
                                Date.now(),
                        });

                        return;
                    }

                    /* ==================================================
                       LOCAL BUNDLE QUESTION
                    ================================================== */

                    if (
                        data?.questionIndex !==
                        undefined
                    ) {
                        const questions =
                            get().questions;

                        const question =
                            questions[
                                Number(
                                    data.questionIndex
                                )
                            ];

                        if (question) {
                            set({
                                questionIndex:
                                    Number(
                                        data.questionIndex
                                    ),
                            });

                            get().startQuestion({
                                ...question,

                                duration:
                                    data.duration ??
                                    30,

                                questionStartTime:
                                    data.questionStartTime ??
                                    Date.now(),
                            });
                        }

                        return;
                    }

                    /* ==================================================
                       FALLBACK
                    ================================================== */

                    get().startCurrentQuestion();
                }
            );

        /* ========================================================
           OPPONENT ANSWERED
        ======================================================== */

        socket
            .off("opponent-answered")
            .on(
                "opponent-answered",
                () => {
                    set({
                        opponentAnswered:
                            true,
                    });
                }
            );

        /* ========================================================
           QUESTION RESULT
        ======================================================== */

        socket
            .off("question-result")
            .on(
                "question-result",
                (data) => {
                    console.log(
                        "🏆 QUESTION RESULT",
                        data
                    );

                    set({
                        phase:
                            "result",

                        correctAnswer:
                            data.correctAnswer ??
                            null,

                        questionResult:
                            data,

                        opponentAnswered:
                            data.opponentAnswered ??
                            get()
                                .opponentAnswered,

                        hasAnswered:
                            true,
                    });
                }
            );

        /* ========================================================
           NEXT QUESTION
        ======================================================== */

        socket
            .off("next-question")
            .on(
                "next-question",
                (data) => {
                    console.log(
                        "➡️ NEXT QUESTION",
                        data
                    );

                    /* ==================================================
                       SERVER SENDS QUESTION
                    ================================================== */

                    if (
                        data?.question
                    ) {
                        set({
                            questionIndex:
                                Number(
                                    data.questionIndex ??
                                    get()
                                        .questionIndex +
                                    1
                                ),
                        });

                        get().startQuestion({
                            ...data.question,

                            questionType:
                                data.questionType ??
                                data.question
                                    ?.questionType ??
                                data.question
                                    ?.questionModel,

                            duration:
                                data.duration ??
                                30,

                            questionStartTime:
                                data.questionStartTime ??
                                Date.now(),
                        });

                        return;
                    }

                    /* ==================================================
                       SERVER SENDS QUESTION INDEX
                    ================================================== */

                    if (
                        data?.questionIndex !==
                        undefined
                    ) {
                        const index =
                            Number(
                                data.questionIndex
                            );

                        const question =
                            get().questions[
                                index
                            ];

                        if (question) {
                            set({
                                questionIndex:
                                    index,
                            });

                            get().startQuestion({
                                ...question,

                                duration:
                                    data.duration ??
                                    30,

                                questionStartTime:
                                    data.questionStartTime ??
                                    Date.now(),
                            });
                        }

                        return;
                    }

                    /* ==================================================
                       FALLBACK LOCAL NEXT
                    ================================================== */

                    get().nextQuestion();
                }
            );

        /* ========================================================
           MATCH ENDED
        ======================================================== */

        socket
            .off("match-ended")
            .on(
                "match-ended",
                (data) => {
                    console.log(
                        "🏁 MATCH ENDED",
                        data
                    );

                    get().endMatch(
                        data
                    );
                }
            );

        /* ========================================================
           MATCH ERROR
        ======================================================== */

        socket
            .off("match-error")
            .on(
                "match-error",
                (data) => {
                    console.error(
                        "❌ MATCH ERROR",
                        data
                    );

                    set({
                        error:
                            data?.message ||
                            "Matchmaking error",

                        phase:
                            "idle",
                    });
                }
            );
    },
});

export default createSocketActions;