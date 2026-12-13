const mongoose = require("mongoose");

const Bundle = require("../models/bundleModel");
const Room = require("../models/room");
const Problem = require("../models/problemModel");
const MCQProblem = require("../models/mcqModel");

const redisClient = require("../config/redis");

// ============================================================
// REDIS CONFIG
// ============================================================

const CACHE_KEY = "game:bundles";
const CACHE_TTL = 3600; // 1 hour


// ============================================================
// CACHE INVALIDATION
// ============================================================

const clearBundleCache = async () => {
  try {
    const keys = await redisClient.keys(`${CACHE_KEY}:*`);

    if (keys.length > 0) {
      await redisClient.del(keys);

      console.log(
        `🧹 Cleared ${keys.length} bundle cache segments.`
      );
    }

    // Root key also
    await redisClient.del(CACHE_KEY);

  } catch (error) {
    console.error(
      "❌ Bundle cache clear error:",
      error.message
    );
  }
};


// ============================================================
// VALIDATE OBJECT ID
// ============================================================

const validateObjectId = (id, fieldName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};


// ============================================================
// VALIDATE QUESTIONS
// ============================================================

const validateQuestions = async (questions) => {
  if (!Array.isArray(questions)) {
    throw new Error("Questions must be an array.");
  }

  if (questions.length < 4 || questions.length > 6) {
    throw new Error(
      "A bundle must contain between 4 and 6 questions."
    );
  }

  const questionKeys = [];

  for (const item of questions) {
    if (!item.questionType || !item.question) {
      throw new Error(
        "Every question must contain questionType and question."
      );
    }

    if (!["MCQ", "DSA"].includes(item.questionType)) {
      throw new Error(
        `Invalid question type: ${item.questionType}`
      );
    }

    validateObjectId(item.question, "question ID");

    const key = `${item.questionType}:${item.question}`;

    if (questionKeys.includes(key)) {
      throw new Error(
        "Duplicate questions are not allowed in the same bundle."
      );
    }

    questionKeys.push(key);
  }

  // ==========================================================
  // FETCH MCQs
  // ==========================================================

  const mcqItems = questions.filter(
    (item) => item.questionType === "MCQ"
  );

  const dsaItems = questions.filter(
    (item) => item.questionType === "DSA"
  );

  let totalPoints = 0;

  // ==========================================================
  // MCQ
  // ==========================================================

  if (mcqItems.length > 0) {
    const mcqIds = mcqItems.map(
      (item) => item.question
    );

    const mcqs = await MCQProblem.find({
      _id: { $in: mcqIds },
    }).select(
      "_id points isActive question options difficulty stage"
    );

    const mcqMap = new Map(
      mcqs.map((mcq) => [
        mcq._id.toString(),
        mcq,
      ])
    );

    for (const item of mcqItems) {
      const mcq = mcqMap.get(
        item.question.toString()
      );

      if (!mcq) {
        throw new Error(
          `MCQ not found: ${item.question}`
        );
      }

      if (mcq.isActive === false) {
        throw new Error(
          `MCQ ${item.question} is inactive.`
        );
      }

      if (
        !Array.isArray(mcq.options) ||
        mcq.options.length !== 4
      ) {
        throw new Error(
          `MCQ ${item.question} must contain exactly 4 options.`
        );
      }

      totalPoints += Number(mcq.points || 0);
    }
  }

  // ==========================================================
  // DSA
  // ==========================================================

  if (dsaItems.length > 0) {
    const problemIds = dsaItems.map(
      (item) => item.question
    );

    const problems = await Problem.find({
      _id: { $in: problemIds },
    }).select(
      "_id title points difficulty stage"
    );

    const problemMap = new Map(
      problems.map((problem) => [
        problem._id.toString(),
        problem,
      ])
    );

    for (const item of dsaItems) {
      const problem = problemMap.get(
        item.question.toString()
      );

      if (!problem) {
        throw new Error(
          `DSA problem not found: ${item.question}`
        );
      }

      totalPoints += Number(
        problem.points || 0
      );
    }
  }

  return {
    totalPoints,
    mcqCount: mcqItems.length,
    dsaCount: dsaItems.length,
  };
};


// ============================================================
// CREATE BUNDLE
// ============================================================

exports.createBundle = async ({
  room,
  name,
  bundleNumber,
  stage,
  questions,
  unlockLevel,
  isActive,
  isLocked,
}) => {

  // ----------------------------------------------------------
  // Validate room ID
  // ----------------------------------------------------------

  validateObjectId(room, "room ID");


  // ----------------------------------------------------------
  // Validate room exists
  // ----------------------------------------------------------

  const roomExists = await Room.findById(room);

  if (!roomExists) {
    throw new Error("Room not found.");
  }


  // ----------------------------------------------------------
  // Validate bundle number
  // ----------------------------------------------------------

  if (
    bundleNumber === undefined ||
    bundleNumber === null
  ) {
    throw new Error("Bundle number is required.");
  }

  bundleNumber = Number(bundleNumber);

  if (!Number.isInteger(bundleNumber) || bundleNumber < 1) {
    throw new Error(
      "Bundle number must be a positive integer."
    );
  }


  // ----------------------------------------------------------
  // Validate stage
  // ----------------------------------------------------------

  stage = Number(stage);

  if (
    !Number.isInteger(stage) ||
    stage < 1 ||
    stage > 25
  ) {
    throw new Error(
      "Stage must be between 1 and 25."
    );
  }


  // ----------------------------------------------------------
  // Check duplicate bundle number inside room
  // ----------------------------------------------------------

  const existingBundle = await Bundle.findOne({
    room,
    bundleNumber,
  });

  if (existingBundle) {
    throw new Error(
      `Bundle ${bundleNumber} already exists in this room.`
    );
  }


  // ----------------------------------------------------------
  // Validate questions
  // ----------------------------------------------------------

  const {
    totalPoints,
    mcqCount,
    dsaCount,
  } = await validateQuestions(questions);


  // ----------------------------------------------------------
  // Prepare questions
  // ----------------------------------------------------------

  const preparedQuestions = questions.map(
  (item, index) => ({
    questionType: item.questionType,

    question: item.question,

    questionModel:
      item.questionType === "MCQ"
        ? "MCQ"
        : "problem",

    order: index + 1,

    duration:
      item.duration !== undefined
        ? Number(item.duration)
        : item.questionType === "DSA"
          ? 60
          : 30,
  })
);


  // ----------------------------------------------------------
  // Create bundle
  // ----------------------------------------------------------

  const bundle = await Bundle.create({
    room,
    name: name?.trim() || `Bundle ${bundleNumber}`,

    bundleNumber,

    stage,

    questions: preparedQuestions,

    unlockLevel:
      unlockLevel !== undefined
        ? Number(unlockLevel)
        : 1,

    isActive:
      isActive !== undefined
        ? Boolean(isActive)
        : true,

    isLocked:
      isLocked !== undefined
        ? Boolean(isLocked)
        : false,

    totalPoints,
  });


  // ----------------------------------------------------------
  // Update Room bundle count
  // ----------------------------------------------------------

  await Room.findByIdAndUpdate(
    room,
    {
      $inc: {
        totalBundles: 1,
      },
    }
  );


  // ----------------------------------------------------------
  // Clear Redis
  // ----------------------------------------------------------

  await clearBundleCache();


  return {
    bundle,
    stats: {
      totalQuestions: questions.length,
      mcqCount,
      dsaCount,
      totalPoints,
    },
  };
};


// ============================================================
// GET ALL BUNDLES OF A ROOM
// ============================================================

exports.getBundlesByRoom = async (
  roomId,
  options = {}
) => {

  validateObjectId(roomId, "room ID");

  const {
    includeInactive = false,
    admin = false,
  } = options;


  // ----------------------------------------------------------
  // Cache key
  // ----------------------------------------------------------

  const cacheKey = admin
    ? `${CACHE_KEY}:room:${roomId}:admin`
    : `${CACHE_KEY}:room:${roomId}`;


  // ----------------------------------------------------------
  // Redis
  // ----------------------------------------------------------

  const cachedBundles =
    await redisClient.get(cacheKey);

  if (cachedBundles) {

    console.log(
      `✅ Bundles Redis HIT (${cacheKey})`
    );

    return JSON.parse(cachedBundles);
  }


  console.log(
    `❌ Bundles Redis MISS → Mongo (${cacheKey})`
  );


  // ----------------------------------------------------------
  // Filter
  // ----------------------------------------------------------

  const filter = {
    room: roomId,
  };

  if (!includeInactive) {
    filter.isActive = true;
  }


  // ----------------------------------------------------------
  // Query
  // ----------------------------------------------------------

  const bundles = await Bundle.find(filter)
    .sort({
      bundleNumber: 1,
    })
    .lean();


  // ----------------------------------------------------------
  // Cache
  // ----------------------------------------------------------

  await redisClient.set(
    cacheKey,
    JSON.stringify(bundles),
    {
      EX: CACHE_TTL,
    }
  );


  return bundles;
};


// ============================================================
// GET SINGLE BUNDLE
// ============================================================

exports.getBundleById = async (
  bundleId,
  options = {}
) => {

  validateObjectId(
    bundleId,
    "bundle ID"
  );

  const {
    admin = false,
  } = options;


  const cacheKey = admin
    ? `${CACHE_KEY}:single:${bundleId}:admin`
    : `${CACHE_KEY}:single:${bundleId}`;


  const cachedBundle =
    await redisClient.get(cacheKey);

  if (cachedBundle) {

    console.log(
      `✅ Bundle Redis HIT (${cacheKey})`
    );

    return JSON.parse(cachedBundle);
  }


  let query = Bundle.findById(bundleId)
    .populate({
      path: "room",
      select: "name type levelRequired isActive",
    });


  // Admin can receive complete information.
  // User also needs question details,
  // but sensitive fields must be removed later.
  query = query.populate({
    path: "questions.question",
  });


  const bundle = await query.lean();


  if (!bundle) {
    throw new Error("Bundle not found.");
  }


  // ----------------------------------------------------------
  // SECURITY FILTER FOR PLAYER
  // ----------------------------------------------------------

  if (!admin) {
  bundle.questions = bundle.questions.map((item) => {
    if (!item.question) {
      return null;
    }

    const q = item.question;

    // ========================================================
    // MCQ
    // ========================================================

    if (item.questionType === "MCQ") {
      return {
        _id: item._id,

        questionType: "MCQ",

        questionModel: "MCQ",

        order: item.order,

        duration: item.duration || 30,

        question: {
          _id: q._id,

          question: q.question || "",

          options: Array.isArray(q.options)
            ? q.options
            : [],

          category: q.category || "",

          tags: Array.isArray(q.tags)
            ? q.tags
            : [],

          difficulty:
            q.difficulty || "Easy",

          stage: q.stage ?? null,

          points: Number(q.points || 0),
        },
      };
    }

    // ========================================================
    // DSA
    // ========================================================

    if (item.questionType === "DSA") {
      return {
        _id: item._id,

        questionType: "DSA",

        questionModel: "problem",

        order: item.order,

        duration: item.duration || 60,

        question: {
          _id: q._id,

          title: q.title || "",

          description:
            q.description || "",

          difficulty:
            q.difficulty || "Easy",

          tags: Array.isArray(q.tags)
            ? q.tags
            : [],

          companies: Array.isArray(q.companies)
            ? q.companies
            : [],

          stage: q.stage ?? null,

          points: Number(q.points || 0),

          constraints:
            q.constraints || "",

          timeComplexity:
            q.timeComplexity || "",

          spaceComplexity:
            q.spaceComplexity || "",

          visibleTestCases:
            Array.isArray(q.visibleTestCases)
              ? q.visibleTestCases
              : [],

          startCode:
            Array.isArray(q.startCode)
              ? q.startCode
              : [],
        },
      };
    }

    return null;
  });

  bundle.questions =
    bundle.questions.filter(Boolean);
}


  // ----------------------------------------------------------
  // Cache
  // ----------------------------------------------------------

  await redisClient.set(
    cacheKey,
    JSON.stringify(bundle),
    {
      EX: CACHE_TTL,
    }
  );


  return bundle;
};


// ============================================================
// UPDATE BUNDLE
// ============================================================

exports.updateBundle = async (
  bundleId,
  updates
) => {

  validateObjectId(
    bundleId,
    "bundle ID"
  );


  const existingBundle =
    await Bundle.findById(bundleId);

  if (!existingBundle) {
    throw new Error("Bundle not found.");
  }


  // ----------------------------------------------------------
  // Allowed fields
  // ----------------------------------------------------------

  const allowedFields = [
    "name",
    "bundleNumber",
    "stage",
    "questions",
    "unlockLevel",
    "isActive",
    "isLocked",
  ];


  const updateData = {};


  for (const field of allowedFields) {

    if (updates[field] !== undefined) {
      updateData[field] = updates[field];
    }
  }


  // ----------------------------------------------------------
  // Validate bundle number
  // ----------------------------------------------------------

  if (updateData.bundleNumber !== undefined) {

    updateData.bundleNumber =
      Number(updateData.bundleNumber);

    if (
      !Number.isInteger(updateData.bundleNumber) ||
      updateData.bundleNumber < 1
    ) {
      throw new Error(
        "Bundle number must be a positive integer."
      );
    }


    const duplicate =
      await Bundle.findOne({
        room: existingBundle.room,
        bundleNumber:
          updateData.bundleNumber,
        _id: {
          $ne: bundleId,
        },
      });

    if (duplicate) {
      throw new Error(
        `Bundle ${updateData.bundleNumber} already exists in this room.`
      );
    }
  }


  // ----------------------------------------------------------
  // Validate stage
  // ----------------------------------------------------------

  if (updateData.stage !== undefined) {

    updateData.stage =
      Number(updateData.stage);

    if (
      !Number.isInteger(updateData.stage) ||
      updateData.stage < 1 ||
      updateData.stage > 25
    ) {
      throw new Error(
        "Stage must be between 1 and 25."
      );
    }
  }


  // ----------------------------------------------------------
  // If questions changed
  // ----------------------------------------------------------

  if (updateData.questions !== undefined) {

    const stats =
      await validateQuestions(
        updateData.questions
      );


    updateData.questions =
  updateData.questions.map(
    (item, index) => ({
      questionType: item.questionType,

      question: item.question,

      questionModel:
        item.questionType === "MCQ"
          ? "MCQ"
          : "problem",

      order: index + 1,

      duration:
        item.duration !== undefined
          ? Number(item.duration)
          : item.questionType === "DSA"
            ? 60
            : 30,
    })
  );


    updateData.totalPoints =
      stats.totalPoints;
  }


  // ----------------------------------------------------------
  // Update
  // ----------------------------------------------------------

  const updatedBundle =
    await Bundle.findByIdAndUpdate(
      bundleId,
      {
        $set: updateData,
      },
      {
        new: true,
        runValidators: true,
      }
    );


  if (!updatedBundle) {
    throw new Error("Bundle update failed.");
  }


  // ----------------------------------------------------------
  // Clear cache
  // ----------------------------------------------------------

  await clearBundleCache();


  return updatedBundle;
};


// ============================================================
// DELETE BUNDLE
// ============================================================

exports.deleteBundle = async (
  bundleId
) => {

  validateObjectId(
    bundleId,
    "bundle ID"
  );


  const bundle =
    await Bundle.findById(bundleId);

  if (!bundle) {
    throw new Error("Bundle not found.");
  }


  const roomId = bundle.room;


  await Bundle.findByIdAndDelete(
    bundleId
  );


  // ----------------------------------------------------------
  // Decrease room bundle count
  // ----------------------------------------------------------

  await Room.findByIdAndUpdate(
    roomId,
    {
      $inc: {
        totalBundles: -1,
      },
    }
  );


  // ----------------------------------------------------------
  // Clear cache
  // ----------------------------------------------------------

  await clearBundleCache();


  return true;
};


// ============================================================
// EXPORT CACHE CLEAR
// ============================================================

exports.clearBundleCache =
  clearBundleCache;