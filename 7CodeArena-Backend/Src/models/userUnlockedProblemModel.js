const mongoose = require("mongoose");

const userUnlockedProblemSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
      index: true,
    },
    problemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "problem",
      required: true,
      index: true,
    },
    unlockedAt: {
      type: Date,
      default: Date.now,
    },
    battleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "battle",
      default: null,
    },
    status: {
      type: String,
      enum: ["unsolved", "attempted", "solved"],
      default: "unsolved",
    },
  },
  { timestamps: true }
);

userUnlockedProblemSchema.index({ userId: 1, problemId: 1 }, { unique: true });

module.exports = mongoose.model("userUnlockedProblem", userUnlockedProblemSchema);