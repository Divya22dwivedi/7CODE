const mongoose = require("mongoose");

const Bundle = require("../models/bundleModel");
const BattleProgress = require("../models/battleProgressModel");

// ============================================================
// VALIDATE OBJECT ID
// ============================================================

const validateObjectId = (id, fieldName = "ID") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error(`Invalid ${fieldName}`);
  }
};

// ============================================================
// GET / CREATE PROGRESS
// ============================================================

const getOrCreateProgress = async ({
  userId,
  roomId,
  stage = 1,
}) => {
  validateObjectId(userId, "user ID");
  validateObjectId(roomId, "room ID");

  stage = Number(stage);

  let progress = await BattleProgress.findOne({
    user: userId,
    room: roomId,
    stage,
  });

  if (!progress) {
    const firstBundle = await Bundle.findOne({
      room: roomId,
      stage,
      isActive: true,
    })
      .sort({ bundleNumber: 1 })
      .lean();

    if (!firstBundle) {
      throw new Error(
        `No active bundle found for stage ${stage}.`
      );
    }

    progress = await BattleProgress.create({
      user: userId,
      room: roomId,
      stage,

      completedBundles: [],

      currentBundle: firstBundle.bundleNumber,

      knownMaxBundle: firstBundle.bundleNumber,

      pendingBundles: [],
    });
  }

  return progress;
};

// ============================================================
// DISCOVER NEW BUNDLES
// ============================================================

const discoverNewBundles = async ({
  progress,
  roomId,
  stage,
}) => {
  const bundles = await Bundle.find({
    room: roomId,
    stage,
    isActive: true,
  })
    .select("_id name bundleNumber stage questions totalPoints")
    .sort({ bundleNumber: 1 })
    .lean();

  if (!bundles.length) {
    throw new Error(
      `No active bundles found for stage ${stage}.`
    );
  }

  const availableNumbers = bundles.map((bundle) =>
    Number(bundle.bundleNumber)
  );

  const availableMax = Math.max(...availableNumbers);

  const knownMax = Number(
    progress.knownMaxBundle || 0
  );

  // New bundles
  const newBundleNumbers = availableNumbers.filter(
    (number) => number > knownMax
  );

  if (newBundleNumbers.length > 0) {
    const existingPending = new Set(
      (progress.pendingBundles || []).map(Number)
    );

    for (const number of newBundleNumbers) {
      if (!existingPending.has(number)) {
        progress.pendingBundles.push(number);
      }
    }

    progress.knownMaxBundle = Math.max(
      knownMax,
      availableMax
    );
  }

  // ==========================================================
  // NORMAL CURSOR VALIDATION
  // ==========================================================

  const availableSet = new Set(
    availableNumbers
  );

  const currentBundle = Number(
    progress.currentBundle
  );

  if (!availableSet.has(currentBundle)) {
    const nextAvailable = availableNumbers.find(
      (number) => number >= currentBundle
    );

    progress.currentBundle =
      nextAvailable ?? availableNumbers[0];
  }

  progress.pendingBundles = [
    ...new Set(
      (progress.pendingBundles || []).map(Number)
    ),
  ].sort((a, b) => a - b);

  await progress.save();

  return {
    progress,
    bundles,
  };
};

// ============================================================
// GET NEXT BUNDLE
// ============================================================

const getNextBundle = async ({
  userId,
  roomId,
  stage = 1,
}) => {
  validateObjectId(userId, "user ID");
  validateObjectId(roomId, "room ID");

  let progress = await getOrCreateProgress({
    userId,
    roomId,
    stage,
  });

  const discovered = await discoverNewBundles({
    progress,
    roomId,
    stage,
  });

  progress = discovered.progress;

  // ==========================================================
  // PRIORITY BUNDLE
  // ==========================================================

  if (
    progress.pendingBundles &&
    progress.pendingBundles.length > 0
  ) {
    progress.pendingBundles.sort(
      (a, b) => Number(a) - Number(b)
    );

    const priorityNumber = Number(
      progress.pendingBundles.shift()
    );

    const bundle = discovered.bundles.find(
      (item) =>
        Number(item.bundleNumber) ===
        priorityNumber
    );

    if (bundle) {
      await progress.save();

      return {
        bundle,
        progress,
        reason: "NEW_BUNDLE_PRIORITY",
      };
    }
  }

  // ==========================================================
  // NORMAL ROTATION
  // ==========================================================

  let currentNumber = Number(
    progress.currentBundle
  );

  if (
    !Number.isInteger(currentNumber) ||
    currentNumber < 1
  ) {
    currentNumber = 1;
  }

  let bundle = discovered.bundles.find(
    (item) =>
      Number(item.bundleNumber) ===
      currentNumber
  );

  // Cursor bundle missing → next available
  if (!bundle) {
    const sortedBundles = [
      ...discovered.bundles,
    ].sort(
      (a, b) =>
        Number(a.bundleNumber) -
        Number(b.bundleNumber)
    );

    bundle =
      sortedBundles.find(
        (item) =>
          Number(item.bundleNumber) >
          currentNumber
      ) ?? sortedBundles[0];

    currentNumber = Number(
      bundle.bundleNumber
    );
  }

  /*
   * IMPORTANT:
   *
   * currentBundle ko yahan advance nahi karenge.
   *
   * Bundle complete hone ke baad
   * completeBundle() cursor advance karega.
   */

  return {
    bundle,
    progress,
    reason: "NORMAL_ROTATION",
  };
};

// ============================================================
// COMPLETE BUNDLE
// ============================================================

const completeBundle = async ({
  userId,
  roomId,
  bundleId,
  matchId = null,
}) => {
  validateObjectId(userId, "user ID");
  validateObjectId(roomId, "room ID");
  validateObjectId(bundleId, "bundle ID");

  if (
    matchId &&
    !mongoose.Types.ObjectId.isValid(matchId)
  ) {
    throw new Error("Invalid match ID");
  }

  const progress =
    await BattleProgress.findOne({
      user: userId,
      room: roomId,
      stage: bundle.stage,
    
    });

  if (!progress) {
    throw new Error(
      "Battle progress not found."
    );
  }

  const bundle = await Bundle.findById(
    bundleId
  ).lean();

  if (!bundle) {
    throw new Error(
      "Bundle not found."
    );
  }

  // ==========================================================
  // PREVENT DUPLICATE MATCH COMPLETION
  // ==========================================================

  if (
    matchId &&
    progress.completedBundles.some(
      (item) =>
        item.matchId &&
        String(item.matchId) ===
          String(matchId)
    )
  ) {
    return progress;
  }

  // ==========================================================
  // HISTORY
  // ==========================================================

  progress.completedBundles.push({
    bundle: bundle._id,
    bundleNumber: Number(
      bundle.bundleNumber
    ),
    playedAt: new Date(),
    matchId: matchId || null,
  });

  // ==========================================================
  // NORMAL CURSOR ADVANCEMENT
  // ==========================================================

  const completedNumber = Number(
    bundle.bundleNumber
  );

  const currentCursor = Number(
    progress.currentBundle
  );

  /*
   * Sirf normal rotation bundle complete hone
   * par cursor move hoga.
   *
   * Example:
   *
   * cursor = 2
   *
   * priority 5 played
   * → cursor remains 2
   *
   * normal 2 played
   * → cursor becomes 3
   */

  if (
    completedNumber === currentCursor
  ) {
    const activeBundles =
      await Bundle.find({
        room: roomId,
        stage: progress.stage,
        isActive: true,
      })
        .select("bundleNumber")
        .sort({ bundleNumber: 1 })
        .lean();

    if (activeBundles.length > 0) {
      const numbers = activeBundles.map(
        (item) =>
          Number(item.bundleNumber)
      );

      const currentIndex =
        numbers.indexOf(completedNumber);

      if (
        currentIndex !== -1 &&
        currentIndex <
          numbers.length - 1
      ) {
        progress.currentBundle =
          numbers[currentIndex + 1];
      } else {
        progress.currentBundle =
          numbers[0];
      }
    }
  }

  await progress.save();

  return progress;
};

// ============================================================
// GET PROGRESS
// ============================================================

const getProgress = async ({
  userId,
  roomId,
  stage = 1,
}) => {
  validateObjectId(userId, "user ID");
  validateObjectId(roomId, "room ID");

  const progress =
    await BattleProgress.findOne({
      user: userId,
      room: roomId,
      stage: Number(stage),
    })
      .populate(
        "completedBundles.bundle",
        "name bundleNumber stage"
      )
      .lean();

  if (!progress) {
    return null;
  }

  return progress;
};

// ============================================================
// EXPORT
// ============================================================

module.exports = {
  getOrCreateProgress,
  discoverNewBundles,
  getNextBundle,
  completeBundle,
  getProgress,
};