const mongoose = require("mongoose");

const completedBundleSchema = new mongoose.Schema(
  {
    bundle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bundle",
      required: true,
    },

    bundleNumber: {
      type: Number,
      required: true,
      min: 1,
    },

    playedAt: {
      type: Date,
      default: Date.now,
    },

    matchId: {
      type: String,
      default: null,
    },
  },
  { _id: true }
);

const battleProgressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },

    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },

    stage: {
      type: Number,
      required: true,
      min: 1,
      max: 25,
      default: 1,
    },

    // Complete play history.
    // Same bundle can appear multiple times.
    completedBundles: {
      type: [completedBundleSchema],
      default: [],
    },

    // NEXT normal rotation bundle
    currentBundle: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Highest bundle discovered by this player
    knownMaxBundle: {
      type: Number,
      default: 1,
      min: 1,
    },

    // Newly discovered bundles waiting for priority
    pendingBundles: {
      type: [
        {
          type: Number,
          min: 1,
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

battleProgressSchema.index(
  {
    user: 1,
    room: 1,
    stage: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model(
  "BattleProgress",
  battleProgressSchema
);