const User = require("../../models/userModel");
const { matches, matchmakingQueues } = require("./state");
const {
  sanitizeBundle,
  getPlayerLevel,
} = require("./helpers");
const {
  processAndAdvance,
  finishMatch,
} = require("./engine");
const judgeDSASubmission = require("./judge");
const { registerMatchmaking } = require("./matchmaking");

const lockMatch = async (io, match) => {
  if (!match) {
    return;
  }

  if (match.status !== "pending") {
    return;
  }

  match.status = "locking";

  try {
    const entryFee =
      Number(match.entryFee || 0);

    const updatedPlayers = [];

    for (const player of match.players) {
      const updatedUser =
        await User.findOneAndUpdate(
          {
            _id: player.user._id,
            coins: {
              $gte: entryFee,
            },
          },
          {
            $inc: {
              coins: -entryFee,
            },
          },
          {
            new: true,
          }
        );

      if (!updatedUser) {
        for (const deducted of updatedPlayers) {
          if (entryFee > 0) {
            await User.findByIdAndUpdate(
              deducted.user._id,
              {
                $inc: {
                  coins: entryFee,
                },
              }
            );
          }
        }

        match.status = "cancelled";

        io.to(match.matchRoom).emit(
          "match_cancelled",
          {
            roomId: match.matchRoom,

            message:
              "Match cancelled because a player could not pay the entry fee.",
          }
        );

        matches.delete(
          match.matchRoom
        );

        return;
      }

      player.user =
        updatedUser;

      updatedPlayers.push(
        player
      );
    }

    for (const player of updatedPlayers) {
      player.socket.emit(
        "update-coins",
        {
          coins:
            player.user.coins,
        }
      );
    }

    const COUNTDOWN_MS = 3000;

    const startTime =
      Date.now() +
      COUNTDOWN_MS;

    match.status = "locked";

    match.startTime =
      startTime;

    match.currentQuestionIndex = 0;

    const publicQuestions =
      match.questions.map(
        (question) =>
          question.publicQuestion
      );

    for (const player of match.players) {
      const opponent =
        match.players.find(
          (p) =>
            p.socket.id !==
            player.socket.id
        );

      const publicBundle =
        sanitizeBundle(match.bundle);

      const publicQuestions =
        publicBundle.questions;

      player.socket.emit("match_ready", {
        matchId: match.matchRoom,

        roomId: match.matchRoom,

        arenaRoomId: match.roomId,

        opponent: {
          userId: opponent.userId,
          username: opponent.user?.username,
          level: getPlayerLevel(opponent.user),
        },

        bundle: publicBundle,

        questions:
          publicBundle?.questions ?? [],

        startTime,

        entryFee: match.entryFee,
      });
    }

    setTimeout(() => {
      const currentMatch =
        matches.get(
          match.matchRoom
        );

      if (
        !currentMatch ||
        currentMatch.status !==
          "locked"
      ) {
        return;
      }

      const firstQuestion =
        currentMatch.questions[0];

      if (!firstQuestion) {
        return finishMatch(
          io,
          currentMatch.matchRoom
        );
      }

      const questionStartTime =
        Date.now();

      currentMatch.questionStartTime =
        questionStartTime;

      io.to(
        currentMatch.matchRoom
      ).emit(
        "start-question",
        {
          question:
            firstQuestion.publicQuestion,

          index: 0,

          startTime:
            questionStartTime,

          duration:
            firstQuestion.duration ||
            30,
        }
      );

      currentMatch.questionTimer =
        setTimeout(() => {
          const activeMatch =
            matches.get(
              currentMatch.matchRoom
            );

          if (
            !activeMatch ||
            activeMatch.isProcessing
          ) {
            return;
          }

          activeMatch.players.forEach(
            (player) => {
              if (
                !player.answers?.[0]
              ) {
                if (
                  !player.answers
                ) {
                  player.answers =
                    [];
                }

                player.answers[0] = {
                  submitted: false,
                  timedOut: true,
                  answeredAt:
                    Date.now(),
                };
              }
            }
          );

          processAndAdvance(
            io,
            currentMatch.matchRoom
          );
        }, (firstQuestion.duration || 30) * 1000);
    }, COUNTDOWN_MS);

    console.log(
      `🔒 MATCH LOCKED | ${match.matchRoom} | Bundle ${match.bundle.bundleNumber}`
    );
  } catch (error) {
    console.error(
      "❌ Lock match error:",
      error
    );

    match.status =
      "cancelled";

    io.to(
      match.matchRoom
    ).emit(
      "match_cancelled",
      {
        roomId:
          match.matchRoom,
        message:
          "Unable to start the battle.",
      }
    );

    matches.delete(
      match.matchRoom
    );
  }
};

const registerBattleSocket = (io, socket) => {
  registerMatchmaking(io, socket, lockMatch);

  socket.on("lock_match", async () => {
    const matchRoom =
      socket.data?.matchRoom;

    if (!matchRoom) {
      return;
    }

    const match =
      matches.get(matchRoom);

    if (!match) {
      return;
    }

    if (
      match.status ===
      "pending"
    ) {
      await lockMatch(
        io,
        match
      );
    }
  });

  socket.on(
    "submit-answer",
    async ({
      roomId,
      matchId,
      bundleId,
      questionIndex,
      questionType,
      answer,
      code,
      language,
    }) => {
      try {
        const match =
          matches.get(roomId);

        if (!match) {
          return socket.emit(
            "match-error",
            {
              message:
                "Match not found.",
            }
          );
        }

        if (
          match.status !==
          "locked"
        ) {
          return;
        }

        const serverQuestionIndex =
          Number(
            match.currentQuestionIndex
          );

        if (
          Number(questionIndex) !==
          serverQuestionIndex
        ) {
          return socket.emit(
            "match-error",
            {
              message:
                "Invalid question.",
            }
          );
        }

        const player =
          match.players.find(
            (p) =>
              p.socket.id ===
              socket.id
          );

        if (!player) {
          return;
        }

        if (
          player.answers?.[
            serverQuestionIndex
          ]?.submitted
        ) {
          return;
        }

        const question =
          match.questions[
            serverQuestionIndex
          ];

        if (!question) {
          return;
        }

        if (!player.answers) {
          player.answers = [];
        }

        if (
          question.questionType ===
          "MCQ"
        ) {
          player.answers[
            serverQuestionIndex
          ] = {
            submitted: true,
            answer,
            answeredAt:
              Date.now(),
          };
        }

        else if (
          question.questionType ===
          "DSA"
        ) {
          if (
            !code ||
            typeof code !==
              "string"
          ) {
            return socket.emit(
              "match-error",
              {
                message:
                  "Code is required.",
              }
            );
          }

          const judgeResult =
            await judgeDSASubmission(
              {
                problem:
                  question.problem,

                code,

                language:
                  language ||
                  "cpp",
              }
            );

          player.answers[
            serverQuestionIndex
          ] = {
            submitted: true,

            code,

            language:
              language ||
              "cpp",

            correct:
              Boolean(
                judgeResult.correct
              ),

            passedTests:
              judgeResult.passedTests,

            totalTests:
              judgeResult.totalTests,

            answeredAt:
              Date.now(),
          };
        }

        socket
          .to(roomId)
          .emit(
            "opponent-answered",
            {
              index:
                serverQuestionIndex,
            }
          );

        const allAnswered =
          match.players.every(
            (p) =>
              p.answers?.[
                serverQuestionIndex
              ]?.submitted
          );

        if (allAnswered) {
          await processAndAdvance(
            io,
            roomId
          );
        }
      } catch (error) {
        console.error(
          "❌ Submit answer error:",
          error
        );

        socket.emit(
          "match-error",
          {
            message:
              "Unable to submit answer.",
          }
        );
      }
    }
  );

  socket.on(
    "leave-queue",
    () => {
      const {
        arenaRoomId,
        matchRoom,
        userId,
      } = socket.data || {};

      if (arenaRoomId) {
        const queue =
          matchmakingQueues.get(
            String(arenaRoomId)
          );

        if (queue) {
          const filtered =
            queue.filter(
              (player) =>
                String(player.userId) !==
                String(userId)
            );

          matchmakingQueues.set(
            String(arenaRoomId),
            filtered
          );

          console.log(
            `❌ Removed ${userId} from queue`
          );
        }
      }

      if (
        matchRoom &&
        matches.has(matchRoom)
      ) {
        const match =
          matches.get(matchRoom);

        if (
          match.status ===
          "pending"
        ) {
          match.status =
            "cancelled";

          socket
            .to(matchRoom)
            .emit(
              "match_cancelled",
              {
                roomId:
                  matchRoom,
                message:
                  "Opponent cancelled the match.",
              }
            );

          matches.delete(
            matchRoom
          );

          console.log(
            `❌ Match cancelled: ${matchRoom}`
          );
        }
      }

      socket.data.matchRoom =
        null;
    }
  );

  socket.on(
    "disconnect",
    async () => {
      const {
        arenaRoomId,
        matchRoom,
        userId,
      } = socket.data || {};

      if (arenaRoomId) {
        const queue =
          matchmakingQueues.get(
            String(arenaRoomId)
          );

        if (queue) {
          const filtered =
            queue.filter(
              (player) =>
                player.socketId !==
                socket.id
            );

          matchmakingQueues.set(
            String(arenaRoomId),
            filtered
          );
        }
      }

      if (
        matchRoom &&
        matches.has(matchRoom)
      ) {
        const match =
          matches.get(matchRoom);

        if (
          match.status ===
          "pending"
        ) {
          match.status =
            "cancelled";

          socket
            .to(matchRoom)
            .emit(
              "match_cancelled",
              {
                roomId:
                  matchRoom,
                message:
                  "Opponent disconnected.",
              }
            );

          matches.delete(
            matchRoom
          );
        } else if (
          match.status ===
          "locked"
        ) {
          const remainingPlayer =
            match.players.find(
              (p) =>
                p.socket.id !==
                socket.id
            );

          if (remainingPlayer) {
            remainingPlayer.score =
              Number(
                remainingPlayer.score ||
                  0
              ) +
              match.questions.reduce(
                (sum, q) =>
                  sum +
                  Number(
                    q.points || 10
                  ),
                0
              );

            remainingPlayer.socket.emit(
              "match-ended",
              {
                roomId:
                  matchRoom,

                reason:
                  "opponent_disconnected",

                winner: {
                  socketId:
                    remainingPlayer.socket
                      .id,

                  userId:
                    remainingPlayer.user
                      ._id,

                  username:
                    remainingPlayer.user
                      .username,
                },

                players:
                  match.players.map(
                    (player) => ({
                      socketId:
                        player.socket
                          .id,

                      userId:
                        player.user
                          ._id,

                      username:
                        player.user
                          .username,

                      score:
                        player.score ||
                        0,
                    })
                  ),
              }
            );
          }

          matches.delete(
            matchRoom
          );
        }
      }

      console.log(
        `🔴 Disconnected: ${socket.id}`
      );
    }
  );
};

module.exports = registerBattleSocket;
