const User = require("../../models/userModel");
const { matches } = require("./state");
const {
  getPlayerLevel,
  completeBundleForPlayer,
} = require("./helpers");

const processQuestionResult = async (
  io,
  match,
  roomId,
  questionIndex
) => {
  if (!match || match.isProcessing) {
    return;
  }

  match.isProcessing = true;

  const question = match.questions[questionIndex];

  if (!question) {
    match.isProcessing = false;
    return;
  }

  const result = [];

  for (const player of match.players) {
    const answerData =
      player.answers?.[questionIndex] || {};

    let correct = false;

    if (question.questionType === "MCQ") {
      correct =
        String(answerData.answer ?? "") ===
        String(question.correctAnswer ?? "");
    }

    if (question.questionType === "DSA") {
      correct = Boolean(answerData.correct);
    }

    if (correct) {
      player.score =
        Number(player.score || 0) +
        Number(question.points || 10);
    }

    result.push({
      socketId: player.socket.id,
      correct,
      score: player.score || 0,
      answered: Boolean(answerData.submitted),
      answeredAt: answerData.answeredAt || null,
    });
  }

  const correctPlayers = match.players.filter((player) => {
    const answerData =
      player.answers?.[questionIndex];

    if (!answerData) return false;

    if (question.questionType === "MCQ") {
      return (
        String(answerData.answer ?? "") ===
        String(question.correctAnswer ?? "")
      );
    }

    return Boolean(answerData.correct);
  });

  let winnerSocketId = null;

  if (correctPlayers.length === 1) {
    winnerSocketId = correctPlayers[0].socket.id;
  } else if (correctPlayers.length === 2) {
    correctPlayers.sort(
      (a, b) =>
        (a.answers?.[questionIndex]?.answeredAt || Infinity) -
        (b.answers?.[questionIndex]?.answeredAt || Infinity)
    );

    winnerSocketId = correctPlayers[0].socket.id;
  }

  for (const player of match.players) {
    const answerData =
      player.answers?.[questionIndex] || {};

    let correct = false;

    if (question.questionType === "MCQ") {
      correct =
        String(answerData.answer ?? "") ===
        String(question.correctAnswer ?? "");
    }

    if (question.questionType === "DSA") {
      correct = Boolean(answerData.correct);
    }

    player.socket.emit("question-result", {
      index: questionIndex,
      questionType: question.questionType,

      correct,

      correctAnswer:
        question.questionType === "MCQ"
          ? question.correctAnswer
          : undefined,

      winner: winnerSocketId,

      score: player.score || 0,

      coinsEarned: correct ? 5 : 0,
      xpEarned: correct ? 2 : 0,
    });
  }

  console.log(
    `✅ Question ${questionIndex} processed | Match ${roomId}`
  );
};

const startNextQuestion = (io, roomId) => {
  const match = matches.get(roomId);

  if (!match) {
    return;
  }

  match.currentQuestionIndex += 1;
  match.isProcessing = false;

  if (
    match.currentQuestionIndex >=
    match.questions.length
  ) {
    finishMatch(io, roomId);
    return;
  }

  const question =
    match.questions[match.currentQuestionIndex];

  const startTime = Date.now();

  match.questionStartTime = startTime;

  io.to(roomId).emit("start-question", {
    question: question.publicQuestion,
    index: match.currentQuestionIndex,
    startTime,
    duration: question.duration || 30,
  });

  match.questionTimer = setTimeout(() => {
    const currentMatch = matches.get(roomId);

    if (!currentMatch) {
      return;
    }

    if (
      currentMatch.currentQuestionIndex !==
      match.currentQuestionIndex
    ) {
      return;
    }

    if (currentMatch.isProcessing) {
      return;
    }

    currentMatch.players.forEach((player) => {
      const index =
        currentMatch.currentQuestionIndex;

      if (!player.answers?.[index]) {
        if (!player.answers) {
          player.answers = [];
        }

        player.answers[index] = {
          submitted: false,
          timedOut: true,
          answeredAt: Date.now(),
        };
      }
    });

    processAndAdvance(io, roomId);
  }, (question.duration || 30) * 1000);
};

const processAndAdvance = async (io, roomId) => {
  const match = matches.get(roomId);

  if (!match || match.isProcessing) {
    return;
  }

  const questionIndex =
    match.currentQuestionIndex;

  if (
    match.questionTimer
  ) {
    clearTimeout(match.questionTimer);
    match.questionTimer = null;
  }

  await processQuestionResult(
    io,
    match,
    roomId,
    questionIndex
  );

  setTimeout(() => {
    const currentMatch = matches.get(roomId);

    if (!currentMatch) {
      return;
    }

    currentMatch.isProcessing = false;

    startNextQuestion(io, roomId);
  }, 2000);
};

const finishMatch = async (io, roomId) => {
  const match = matches.get(roomId);

  if (!match) {
    return;
  }

  match.status = "finished";

  if (match.questionTimer) {
    clearTimeout(match.questionTimer);
    match.questionTimer = null;
  }

  const [player1, player2] = match.players;

  const score1 = Number(player1.score || 0);
  const score2 = Number(player2.score || 0);

  let winner = null;

  if (score1 > score2) {
    winner = player1;
  } else if (score2 > score1) {
    winner = player2;
  }

  await Promise.all(
    match.players.map((player) =>
      completeBundleForPlayer(
        player.user._id,
        match.roomId,
        match.bundle,
        match.matchRoom
      )
    )
  );

  io.to(roomId).emit("match-ended", {
    roomId,

    bundle: {
      id: match.bundle._id,
      bundleNumber: match.bundle.bundleNumber,
      stage: match.bundle.stage,
    },

    winner: winner
      ? {
          socketId: winner.socket.id,
          userId: winner.user._id,
          username: winner.user.username,
        }
      : null,

    players: match.players.map((player) => ({
      socketId: player.socket.id,
      userId: player.user._id,
      username: player.user.username,
      level: getPlayerLevel(player.user),
      score: player.score || 0,
    })),
  });

  for (const player of match.players) {
    const won =
      winner &&
      String(winner.user._id) ===
        String(player.user._id);

    try {
      await User.findByIdAndUpdate(
        player.user._id,
        {
          $inc: {
            totalGames: 1,
            ...(won
              ? {
                  gamesWon: 1,
                  totalWinning: 1,
                }
              : {}),
          },
        }
      );

      player.socket.emit("update-stats", {
        gamesWon: player.user.gamesWon || 0,
        totalGames: player.user.totalGames || 0,
        winStreak: player.user.winStreak || 0,
      });
    } catch (error) {
      console.error(
        "❌ Player statistics update error:",
        error
      );
    }
  }

  console.log(
    `🏁 Match finished: ${roomId} | ${score1} - ${score2}`
  );

  setTimeout(() => {
    matches.delete(roomId);
  }, 5000);
};

module.exports = {
  processQuestionResult,
  startNextQuestion,
  processAndAdvance,
  finishMatch,
};
