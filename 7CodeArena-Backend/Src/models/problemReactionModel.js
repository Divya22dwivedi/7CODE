const mongoose = require("mongoose");

const problemReactionSchema = new mongoose.Schema(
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
    type: {
      type: String,
      enum: ["like", "dislike"],
      required: true,
    },
  },
  { timestamps: true }
);

problemReactionSchema.index({ userId: 1, problemId: 1 }, { unique: true });

module.exports = mongoose.model("problemReaction", problemReactionSchema);