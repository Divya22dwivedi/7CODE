import socket from "../../utils/socket";

const createMatchActions = (set, get) => ({
    /* ============================================================
       🎮 MATCH DATA
    ============================================================ */

    setMatchData: (data) => {
        set({
            matchData: data,

            roomId:
                data?.roomId ??
                data?.room?._id ??
                null,
        });
    },

    clearMatchData: () => {
        set({
            matchData: null,
        });
    },

    /* ============================================================
       🔎 START MATCHMAKING
    ============================================================ */

    startMatchmaking: () => {
        const {
            roomId,
            matchData,
            _id,
            username,
            level,
        } = get();

        const targetRoomId =
            roomId ??
            matchData?.roomId ??
            matchData?.room?._id;

        if (!targetRoomId) {
            console.error(
                "❌ Cannot start matchmaking: roomId missing"
            );

            return;
        }

        if (!_id) {
            console.error(
                "❌ Cannot start matchmaking: userId missing"
            );

            return;
        }

        set({
            phase: "matchmaking",
            error: null,
        });

        socket.emit(
            "join-matchmaking",
            {
                roomId: targetRoomId,

                userId: _id,

                username,

                level:
                    Number(
                        level || 1
                    ),
            }
        );
    },

    /* ============================================================
       ⚔️ START MATCH
    ============================================================ */

    startMatch: ({
        matchId,
        roomId,
        opponent,
        bundle,
        questions,
        entryFee,
        battleProgress,
        bundleSelectionReason,
    }) => {
        console.log(
            "🔥 STORE startMatch()"
        );

        console.log(
            "📦 Bundle received:",
            bundle
        );

        console.log(
            "❓ Questions received:",
            questions
        );

        /* ========================================================
           PREVIOUS BUNDLE
        ======================================================== */

        const previousBundle =
            get().bundle;

        /* ========================================================
           QUESTIONS
        ======================================================== */

        const safeQuestions =
            Array.isArray(questions)
                ? [...questions].sort(
                    (a, b) =>
                        Number(
                            a?.order ?? 0
                        ) -
                        Number(
                            b?.order ?? 0
                        )
                )
                : Array.isArray(
                    bundle?.questions
                )
                    ? [
                        ...bundle.questions,
                    ].sort(
                        (a, b) =>
                            Number(
                                a?.order ?? 0
                            ) -
                            Number(
                                b?.order ?? 0
                            )
                    )
                    : Array.isArray(
                        previousBundle?.questions
                    )
                        ? [
                            ...previousBundle.questions,
                        ].sort(
                            (a, b) =>
                                Number(
                                    a?.order ?? 0
                                ) -
                                Number(
                                    b?.order ?? 0
                                )
                        )
                        : [];

        /* ========================================================
           BUNDLE
        ======================================================== */

        const normalizedBundle =
            bundle
                ? {
                    ...bundle,
                    questions:
                        safeQuestions,
                }
                : previousBundle
                    ? {
                        ...previousBundle,
                        questions:
                            safeQuestions,
                    }
                    : null;

        console.log(
            "📦 FINAL NORMALIZED BUNDLE:",
            normalizedBundle
        );

        set({
            phase: "countdown",

            matchId:
                matchId ??
                roomId ??
                null,

            roomId:
                roomId ??
                null,

            opponent:
                opponent ??
                null,

            entryFee:
                Number(
                    entryFee ?? 0
                ),

            battleProgress:
                battleProgress ??
                get().battleProgress ??
                null,

            bundleSelectionReason:
                bundleSelectionReason ??
                get().bundleSelectionReason ??
                null,

            bundle:
                normalizedBundle,

            bundleId:
                normalizedBundle?._id ??
                normalizedBundle?.id ??
                null,

            bundleNumber:
                normalizedBundle?.bundleNumber ??
                null,

            bundleStage:
                normalizedBundle?.stage ??
                null,

            questions:
                safeQuestions,

            questionIndex: 0,

            totalQuestions:
                safeQuestions.length,

            currentQuestion: null,

            selectedAnswer: null,

            submittedCode: "",

            hasAnswered: false,

            opponentAnswered: false,

            correctAnswer: null,

            questionResult: null,

            questionStartTime:
                Date.now(),

            questionDuration: 3,

            timeLeft: 3,
        });

        console.log(
            "✅ STORE STATE SET WITH BUNDLE:",
            normalizedBundle
        );

        console.log(
            "✅ STORE QUESTIONS:",
            safeQuestions
        );
    },

    /* ============================================================
       🏆 END MATCH
    ============================================================ */

    endMatch: (result = null) => {
        set({
            phase: "finished",

            currentQuestion: null,

            selectedAnswer: null,

            submittedCode: "",

            timeLeft: 0,

            questionStartTime: null,

            matchResult:
                result,
        });
    },
});

export default createMatchActions;