const initialGameState = {
    /* ============================================================
       🧠 USER STATE
    ============================================================ */

    _id: null,
    username: "",
    cash: 0,
    coins: 0,

    level: 1,

    experience: 0,
    xpToNextLevel: 15,

    nextBonusTime: 0,
    videoRewardCount: 0,

    uniqueId: "",
    rank: "Trainee",

    totalWinning: 0,
    gamesWon: 0,
    totalGames: 0,
    winStreak: 0,

    tournamentsWon: 0,
    totalTournaments: 0,

    superCards: {},
    achievements: {},

    loading: false,
    error: null,

    /* ============================================================
       ⚔️ GAME PHASE
    ============================================================ */

    phase: "idle",

    /* ============================================================
       🏟️ MATCH DATA
    ============================================================ */

    matchData: null,

    matchId: null,
    roomId: null,

    opponent: null,

    entryFee: 0,

    /* ============================================================
       📦 BUNDLE DATA
    ============================================================ */

    bundle: null,

    bundleId: null,

    bundleNumber: null,

    bundleStage: null,

    /* ============================================================
       📊 BATTLE PROGRESS
    ============================================================ */

    battleProgress: null,

    bundleSelectionReason: null,

    /* ============================================================
       ❓ QUESTIONS
    ============================================================ */

    questions: [],

    currentQuestion: null,

    questionIndex: 0,

    totalQuestions: 0,

    /* ============================================================
       🧠 ANSWER STATE
    ============================================================ */

    selectedAnswer: null,

    submittedCode: "",

    hasAnswered: false,

    opponentAnswered: false,

    /* ============================================================
       ⏳ TIMER
    ============================================================ */

    questionStartTime: null,

    questionDuration: 30,

    timeLeft: 0,

    /* ============================================================
       🏆 RESULT
    ============================================================ */

    correctAnswer: null,

    questionResult: null,

    matchResult: null,
};

export default initialGameState;