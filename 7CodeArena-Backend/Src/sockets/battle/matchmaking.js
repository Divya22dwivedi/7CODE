const User = require("../../models/userModel");
const Room = require("../../models/room");
const { matches, matchmakingQueues, processingQueues } = require("./state");
const {
  getPlayerLevel,
  selectNextBundle,
  sanitizeBundle,
  findBestOpponent,
} = require("./helpers");

const generateMatchQuestions = (room) => {
  const problems = room.problems || [];

  const shuffled = [...problems].sort(() => 0.5 - Math.random());

  return shuffled.slice(0, 5).map((q, index) => ({
    id: q._id,
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    duration: q.duration || 30,
    index,
  }));
};

const createMatch = async (
  io,
  arenaRoomId,
  player1,
  player2,
  socket1,
  socket2
) => {
  const matchRoom =
    `match_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 10)}`;

  socket1.join(matchRoom);
  socket2.join(matchRoom);

  socket1.data.matchRoom =
    matchRoom;

  socket2.data.matchRoom =
    matchRoom;

  const [user1, user2] =
    await Promise.all([
      User.findById(player1.userId),
      User.findById(player2.userId),
    ]);

  if (!user1 || !user2) {
    return;
  }

  let bundleData;

  try {
    bundleData =
      await selectNextBundle(
        arenaRoomId,
        player1,
        player2
      );
  } catch (bundleError) {
    console.error(
      "❌ Bundle selection error:",
      bundleError
    );

    socket1.leave(matchRoom);
    socket2.leave(matchRoom);

    socket1.data.matchRoom = null;
    socket2.data.matchRoom = null;

    socket1.emit("match-error", {
      message:
        "No battle bundle is currently available.",
    });

    socket2.emit("match-error", {
      message:
        "No battle bundle is currently available.",
    });

    return;
  }

  const {
    bundle,
    p1Completed,
    p2Completed,
  } = bundleData;

  const publicBundle =
    sanitizeBundle(bundle);

  if (
    publicBundle.questions.length < 4 ||
    publicBundle.questions.length > 6
  ) {
    console.error(
      `❌ Invalid bundle ${bundle._id}: ${publicBundle.questions.length} questions`
    );

    socket1.emit("match-error", {
      message:
        "Selected bundle has invalid question count.",
    });

    socket2.emit("match-error", {
      message:
        "Selected bundle has invalid question count.",
    });

    return;
  }

  const internalQuestions =
    bundle.questions.map(
      (bundleQuestion, index) => {
        const q =
          bundleQuestion.question;

        return {
          index,

          id: q._id,

          questionType:
            bundleQuestion.questionType,

          questionModel:
            bundleQuestion.questionModel,

          correctAnswer:
            bundleQuestion.questionType ===
            "MCQ"
              ? q.correctAnswer
              : undefined,

          hiddenTestCases:
            bundleQuestion.questionType ===
            "DSA"
              ? q.hiddenTestCases || []
              : [],

          problem: q,

          points:
            Number(q.points || 10),

          duration:
            Number(
              bundleQuestion.duration ||
              (
                bundleQuestion.questionType ===
                "DSA"
                  ? 60
                  : 30
              )
            ),

          publicQuestion:
            publicBundle.questions[index],
        };
      }
    );

  const room = await Room.findById(arenaRoomId);
  const entryFee =
    Number(room.entryFee || 0);

  const match = {
    status: "pending",

    roomId: String(arenaRoomId),

    matchRoom,

    entryFee,

    bundle: bundle,

    players: [
      {
        socket: socket1,
        user: user1,
        userId: String(user1._id),
        score: 0,
        answers: [],
      },

      {
        socket: socket2,
        user: user2,
        userId: String(user2._id),
        score: 0,
        answers: [],
      },
    ],

    questions: internalQuestions,

    currentQuestionIndex: 0,

    questionStartTime: null,

    questionTimer: null,

    isProcessing: false,

    createdAt: Date.now(),
  };

  matches.set(
    matchRoom,
    match
  );

  socket1.emit("match_found", {
    roomId: matchRoom,

    opponent: {
      id: user2._id,
      name: user2.username,
      level: getPlayerLevel(user2),
    },

    entryFee,

    bundle: publicBundle,

    yourProgress: p1Completed,

    opponentProgress: p2Completed,
  });

  socket2.emit("match_found", {
    roomId: matchRoom,
    opponent: {
      id: user1._id,
      name: user1.username,
      level: getPlayerLevel(user1),
    },
    entryFee,
    bundle: publicBundle,
    yourProgress: p2Completed,
    opponentProgress: p1Completed,
  });

  console.log(
    `🔥 MATCH FOUND | ${user1.username} L${getPlayerLevel(
      user1
    )} vs ${user2.username} L${getPlayerLevel(
      user2
    )} | Bundle ${bundle.bundleNumber}`
  );

  return match;
};

const registerMatchmaking = (io, socket, lockMatch) => {
  socket.on(
    "join_matchmaking",
    async ({ arenaRoomId, userId, userName, level }) => {
      try {
        if (!arenaRoomId || !userId) {
          return socket.emit("match-error", {
            message: "Missing room or user.",
          });
        }

        const user = await User.findById(userId);

        if (!user) {
          return socket.emit("match-error", {
            message: "User not found.",
          });
        }

        const room = await Room.findById(arenaRoomId);

        if (!room || !room.isActive) {
          return socket.emit("match-error", {
            message: "Battle room is unavailable.",
          });
        }

        const playerLevel = getPlayerLevel(user);

        socket.data = {
          ...socket.data,

          userId: String(user._id),
          userName: user.username || userName,
          arenaRoomId: String(arenaRoomId),
          battleLevel: playerLevel,
        };

        if (!matchmakingQueues.has(String(arenaRoomId))) {
          matchmakingQueues.set(
            String(arenaRoomId),
            []
          );
        }

        const queue =
          matchmakingQueues.get(String(arenaRoomId));

        const alreadyQueued = queue.some(
          (player) =>
            String(player.userId) ===
            String(userId)
        );

        if (alreadyQueued) {
          return socket.emit("match-error", {
            message: "You are already in matchmaking.",
          });
        }

        for (const [, existingMatch] of matches) {
          const exists = existingMatch.players?.some(
            (player) =>
              String(player.user._id) ===
              String(userId)
          );

          if (exists) {
            return socket.emit("match-error", {
              message: "You are already in a match.",
            });
          }
        }

        const queuePlayer = {
          socketId: socket.id,
          userId: String(user._id),
          userName: user.username || userName,
          level: playerLevel,
          joinedAt: Date.now(),
        };

        queue.push(queuePlayer);

        queue.sort(
          (a, b) => a.joinedAt - b.joinedAt
        );

        socket.emit("matchmaking-joined", {
          roomId: arenaRoomId,
          level: playerLevel,
          queuePosition: queue.length,
        });

        console.log(
          `🎯 Queue [${arenaRoomId}] → ${user.username} | Level ${playerLevel} | ${queue.length} players`
        );

        if (processingQueues.has(String(arenaRoomId))) {
          return;
        }

        processingQueues.add(String(arenaRoomId));

        try {
          while (queue.length >= 2) {
            const player1 = queue.shift();

            const opponent =
              findBestOpponent(queue, player1);

            if (!opponent) {
              queue.unshift(player1);
              break;
            }

            const opponentIndex =
              queue.findIndex(
                (p) =>
                  p.socketId ===
                  opponent.socketId
              );

            if (opponentIndex === -1) {
              queue.unshift(player1);
              break;
            }

            const player2 =
              queue.splice(
                opponentIndex,
                1
              )[0];

            const socket1 =
              io.sockets.sockets.get(
                player1.socketId
              );

            const socket2 =
              io.sockets.sockets.get(
                player2.socketId
              );

            if (!socket1 || !socket2) {
              if (socket1) {
                queue.unshift(player1);
              }

              if (socket2) {
                queue.unshift(player2);
              }

              continue;
            }

            const match = await createMatch(
              io,
              arenaRoomId,
              player1,
              player2,
              socket1,
              socket2
            );

            if (!match) {
              continue;
            }

            const MATCH_CONFIRM_TIME = 5000;

            setTimeout(() => {
              const currentMatch =
                matches.get(match.matchRoom);

              if (
                !currentMatch ||
                currentMatch.status !==
                  "pending"
              ) {
                return;
              }

              lockMatch(io, currentMatch);
            }, MATCH_CONFIRM_TIME);
          }
        } finally {
          processingQueues.delete(
            String(arenaRoomId)
          );
        }
      } catch (error) {
        console.error(
          "❌ Matchmaking error:",
          error
        );

        socket.emit("match-error", {
          message:
            "Unable to start matchmaking.",
        });
      }
    }
  );
};

module.exports = {
  generateMatchQuestions,
  registerMatchmaking,
};
