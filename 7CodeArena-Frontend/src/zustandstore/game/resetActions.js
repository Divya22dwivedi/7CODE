import socket from "../../utils/socket";

const createResetActions = (set) => ({
    /* ============================================================
       🔥 RESET GAME ONLY
    ============================================================ */

    resetMatch: () => {
        set({
            phase: "idle",

            matchId: null,

            roomId: null,

            opponent: null,

            entryFee: 0,

            bundle: null,

            bundleId: null,

            bundleNumber: null,

            bundleStage: null,

            battleProgress: null,

            bundleSelectionReason:
                null,

            questions: [],

            currentQuestion:
                null,

            questionIndex:
                0,

            totalQuestions:
                0,

            selectedAnswer:
                null,

            submittedCode:
                "",

            hasAnswered:
                false,

            opponentAnswered:
                false,

            questionStartTime:
                null,

            questionDuration:
                30,

            timeLeft:
                0,

            correctAnswer:
                null,

            questionResult:
                null,

            matchResult:
                null,
        });
    },

    /* ============================================================
       🔥 COMPLETE RESET
    ============================================================ */

    reset: () => {
        socket.disconnect();

        set({
            _id: null,

            username: "",

            coins: 0,

            cash: 0,

            level: 1,

            experience: 0,

            xpToNextLevel: 15,

            totalGames: 0,

            gamesWon: 0,

            winStreak: 0,

            phase: "idle",

            matchData: null,

            matchId: null,

            roomId: null,

            opponent: null,

            entryFee: 0,

            bundle: null,

            bundleId: null,

            bundleNumber: null,

            bundleStage: null,

            questions: [],

            currentQuestion:
                null,

            questionIndex:
                0,

            totalQuestions:
                0,

            selectedAnswer:
                null,

            submittedCode:
                "",

            hasAnswered:
                false,

            opponentAnswered:
                false,

            questionStartTime:
                null,

            questionDuration:
                30,

            timeLeft:
                0,

            correctAnswer:
                null,

            questionResult:
                null,

            matchResult:
                null,
        });
    },
});

export default createResetActions;