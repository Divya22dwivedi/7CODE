const Room = require("../../models/room");
const Bundle = require("../../models/bundleModel");
const BattleProgress = require("../../models/battleProgressModel");
const MCQ = require("../../models/mcqModel");
const Problem = require("../../models/problemModel");

const getPlayerLevel = (user) => {
  return Number(
    user?.battleArenaLevel ??
    user?.battleArena?.level ??
    user?.level ??
    1
  );
};

const getBattleProgress = async (userId, roomId, stage = 1) => {
  let progress = await BattleProgress.findOne({
    user: userId,
    room: roomId,
    stage: Number(stage),
  });

  if (!progress) {
    progress = await BattleProgress.create({
      user: userId,
      room: roomId,
      stage: Number(stage),
      completedBundles: [],
      currentBundle: 1,
      knownMaxBundle: 1,
      pendingBundles: [],
    });
  }

  return progress;
};

const getHighestCompletedBundle = async (
  userId,
  roomId,
  stage = 1
) => {
  const progress = await getBattleProgress(
    userId,
    roomId,
    stage
  );

  if (!progress.completedBundles?.length) {
    return 0;
  }

  const completedNumbers = progress.completedBundles
    .map((item) => {
      if (typeof item === "number") {
        return Number(item);
      }

      return Number(
        item?.bundleNumber ||
        0
      );
    })
    .filter((number) => number > 0);

  return completedNumbers.length
    ? Math.max(...completedNumbers)
    : 0;
};

const loadCompleteBattleBundle = async (
  bundleId
) => {
  const bundle = await Bundle.findById(bundleId)
    .lean();

  if (!bundle) {
    throw new Error("Bundle not found.");
  }

  if (!bundle.isActive) {
    throw new Error("Bundle is inactive.");
  }

  if (
    !Array.isArray(bundle.questions) ||
    bundle.questions.length < 4 ||
    bundle.questions.length > 6
  ) {
    throw new Error(
      "Bundle must contain between 4 and 6 questions."
    );
  }

  const mcqIds = [];
  const problemIds = [];

  for (const item of bundle.questions) {
    if (
      item.questionModel === "MCQ" ||
      item.questionType === "MCQ"
    ) {
      mcqIds.push(item.question);
    }

    if (
      item.questionModel === "problem" ||
      item.questionType === "DSA"
    ) {
      problemIds.push(item.question);
    }
  }

  const [mcqs, problems] = await Promise.all([
    mcqIds.length
      ? MCQ.find({
          _id: {
            $in: mcqIds,
          },
        }).lean()
      : [],

    problemIds.length
      ? Problem.find({
          _id: {
            $in: problemIds,
          },
        }).lean()
      : [],
  ]);

  const mcqMap = new Map(
    mcqs.map((question) => [
      String(question._id),
      question,
    ])
  );

  const problemMap = new Map(
    problems.map((problem) => [
      String(problem._id),
      problem,
    ])
  );

  const populatedQuestions =
    bundle.questions
      .map((item) => {
        const id = String(item.question);

        let question = null;

        if (
          item.questionModel === "MCQ" ||
          item.questionType === "MCQ"
        ) {
          question = mcqMap.get(id);
        }

        if (
          item.questionModel === "problem" ||
          item.questionType === "DSA"
        ) {
          question = problemMap.get(id);
        }

        if (!question) {
          console.error(
            "❌ Bundle question document not found:",
            {
              bundleId: bundle._id,
              questionId: id,
              questionType: item.questionType,
              questionModel: item.questionModel,
            }
          );

          return null;
        }

        return {
          ...item,

          question: question,
        };
      })
      .filter(Boolean);

  if (
    populatedQuestions.length !==
    bundle.questions.length
  ) {
    throw new Error(
      `Bundle ${bundle.bundleNumber} contains invalid or missing questions.`
    );
  }

  populatedQuestions.sort(
    (a, b) =>
      Number(a.order) -
      Number(b.order)
  );

  return {
    ...bundle,
    questions: populatedQuestions,
  };
};

const selectNextBundle = async (
  roomId,
  player1,
  player2
) => {
  const room = await Room.findById(roomId).lean();

  if (!room) {
    throw new Error("Battle room not found.");
  }

  const stage = Number(
    room.stage || 1
  );

  const [p1Completed, p2Completed] =
    await Promise.all([
      getHighestCompletedBundle(
        player1.userId,
        roomId,
        stage
      ),

      getHighestCompletedBundle(
        player2.userId,
        roomId,
        stage
      ),
    ]);

  const nextBundleNumber =
    Math.max(
      p1Completed,
      p2Completed
    ) + 1;

  console.log(
    `🎯 Bundle selection | ` +
    `${player1.userName}: ${p1Completed} | ` +
    `${player2.userName}: ${p2Completed} | ` +
    `Next: ${nextBundleNumber}`
  );

  let bundle = await Bundle.findOne({
    room: roomId,
    stage,
    bundleNumber: nextBundleNumber,
    isActive: true,
  }).lean();

  if (!bundle) {
    console.warn(
      `⚠️ Bundle ${nextBundleNumber} not found.`
    );

    bundle = await Bundle.findOne({
      room: roomId,
      stage,
      bundleNumber: {
        $gt: nextBundleNumber,
      },
      isActive: true,
    })
      .sort({
        bundleNumber: 1,
      })
      .lean();
  }

  if (!bundle) {
    throw new Error(
      `No active bundle available for room ${roomId}, stage ${stage}`
    );
  }

  bundle =
    await loadCompleteBattleBundle(
      bundle._id
    );

  console.log(
    "🔥 COMPLETE BUNDLE LOADED:"
  );

  console.log(
    JSON.stringify(
      {
        id: bundle._id,
        bundleNumber: bundle.bundleNumber,
        stage: bundle.stage,

        questions:
          bundle.questions.map(
            (item) => ({
              type:
                item.questionType,

              model:
                item.questionModel,

              id:
                item.question?._id,

              mcqQuestion:
                item.questionType ===
                "MCQ"
                  ? item.question?.question
                  : undefined,

              options:
                item.questionType ===
                "MCQ"
                  ? item.question?.options
                  : undefined,

              dsaTitle:
                item.questionType ===
                "DSA"
                  ? item.question?.title
                  : undefined,
            })
          ),
      },
      null,
      2
    )
  );

  return {
    bundle,
    p1Completed,
    p2Completed,
    stage,
  };
};

const sanitizeQuestion = (bundleQuestion) => {
  const question =
    bundleQuestion?.question;

  if (!question) {
    console.error(
      "❌ Question document missing:",
      bundleQuestion
    );

    return null;
  }

  if (
    bundleQuestion.questionType === "MCQ" ||
    bundleQuestion.questionModel === "MCQ"
  ) {
    return {
      id: String(question._id),

      questionType: "MCQ",

      questionModel: "MCQ",

      question: {
        _id: String(question._id),

        question:
          question.question || "",

        options:
          Array.isArray(question.options)
            ? question.options
            : [],

        category:
          question.category || "",

        tags:
          Array.isArray(question.tags)
            ? question.tags
            : [],

        difficulty:
          question.difficulty || "Easy",

        stage:
          question.stage ?? null,

        points:
          Number(
            question.points ?? 10
          ),
      },

      order:
        Number(bundleQuestion.order),

      duration:
        Number(
          bundleQuestion.duration ||
          30
        ),
    };
  }

  if (
    bundleQuestion.questionType === "DSA" ||
    bundleQuestion.questionModel === "problem"
  ) {
    return {
      id: String(question._id),

      questionType: "DSA",

      questionModel: "problem",

      question: {
        _id: String(question._id),

        title:
          question.title || "",

        description:
          question.description || "",

        difficulty:
          question.difficulty || "Easy",

        tags:
          Array.isArray(question.tags)
            ? question.tags
            : [],

        companies:
          Array.isArray(question.companies)
            ? question.companies
            : [],

        stage:
          question.stage ?? null,

        points:
          Number(
            question.points ?? 10
          ),

        constraints:
          question.constraints || "",

        timeComplexity:
          question.timeComplexity || "",

        spaceComplexity:
          question.spaceComplexity || "",

        visibleTestCases:
          Array.isArray(
            question.visibleTestCases
          )
            ? question.visibleTestCases
            : [],

        startCode:
          Array.isArray(
            question.startCode
          )
            ? question.startCode
            : [],
      },

      order:
        Number(bundleQuestion.order),

      duration:
        Number(
          bundleQuestion.duration ||
          60
        ),
    };
  }

  console.error(
    "❌ Unknown bundle question type:",
    bundleQuestion
  );

  return null;
};

const sanitizeBundle = (bundle) => {
    if (!bundle) return null;

    return {
        id: String(bundle._id),

        name: bundle.name,

        bundleNumber:
            Number(bundle.bundleNumber),

        stage:
            Number(bundle.stage),

        unlockLevel:
            Number(bundle.unlockLevel || 1),

        isActive:
            Boolean(bundle.isActive),

        isLocked:
            Boolean(bundle.isLocked),

        totalPoints:
            Number(bundle.totalPoints || 0),

        questions:
            Array.isArray(bundle.questions)
                ? [...bundle.questions]
                    .sort(
                        (a, b) =>
                            Number(a.order || 0) -
                            Number(b.order || 0)
                    )
                    .map(sanitizeQuestion)
                    .filter(Boolean)
                : [],
    };
};

const findBestOpponent = (queue, player) => {
  if (!queue.length) {
    return null;
  }

  const sameLevelPlayers = queue.filter(
    (candidate) =>
      Number(candidate.level) === Number(player.level)
  );

  if (sameLevelPlayers.length) {
    return sameLevelPlayers.sort(
      (a, b) => a.joinedAt - b.joinedAt
    )[0];
  }

  return [...queue].sort((a, b) => {
    const levelDifferenceA = Math.abs(
      Number(a.level) - Number(player.level)
    );

    const levelDifferenceB = Math.abs(
      Number(b.level) - Number(player.level)
    );

    if (levelDifferenceA !== levelDifferenceB) {
      return levelDifferenceA - levelDifferenceB;
    }

    return a.joinedAt - b.joinedAt;
  })[0];
};

const completeBundleForPlayer = async (
  userId,
  roomId,
  bundle,
  matchId
) => {
  if (!userId || !roomId || !bundle) {
    return;
  }

  try {
    const stage =
      Number(bundle.stage || 1);

    let progress =
      await BattleProgress.findOne({
        user: userId,
        room: roomId,
        stage,
      });

    if (!progress) {
      progress =
        await BattleProgress.create({
          user: userId,
          room: roomId,
          stage,

          completedBundles: [],

          currentBundle: 1,

          knownMaxBundle:
            Number(bundle.bundleNumber || 1),

          pendingBundles: [],
        });
    }

    const alreadyCompleted =
      progress.completedBundles.some(
        (item) =>
          String(item.matchId || "") ===
          String(matchId || "")
      );

    if (alreadyCompleted) {
      console.log(
        `ℹ️ Bundle already completed for match ${matchId}`
      );

      return;
    }

    progress.completedBundles.push({
      bundle: bundle._id,

      bundleNumber:
        Number(bundle.bundleNumber),

      playedAt:
        new Date(),

      matchId:
        matchId || null,
    });

    progress.knownMaxBundle =
      Math.max(
        Number(
          progress.knownMaxBundle || 1
        ),
        Number(bundle.bundleNumber || 1)
      );

    progress.currentBundle =
      Number(bundle.bundleNumber) + 1;

    await progress.save();

    console.log(
      `✅ Bundle completed | ` +
      `User ${userId} | ` +
      `Bundle ${bundle.bundleNumber} | ` +
      `Match ${matchId}`
    );
  } catch (error) {
    console.error(
      "❌ Failed updating BattleProgress:",
      error
    );
  }
};

module.exports = {
  getPlayerLevel,
  getBattleProgress,
  getHighestCompletedBundle,
  loadCompleteBattleBundle,
  selectNextBundle,
  sanitizeQuestion,
  sanitizeBundle,
  findBestOpponent,
  completeBundleForPlayer,
};
