const mongoose = require("mongoose");

const { Schema } = mongoose;

// ============================================================
// BUNDLE QUESTION
// ============================================================

const bundleQuestionSchema = new Schema(
  {
    questionType: {
      type: String,
      enum: ["MCQ", "DSA"],
      required: true,
    },

    question: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: "questionModel",
    },

    questionModel: {
      type: String,
      enum: ["MCQ", "problem"],
      required: true,
    },

    order: {
      type: Number,
      required: true,
      min: 1,
    },

    // Battle timer for this particular question
    duration: {
      type: Number,
      required: true,
      min: 10,
      max: 600,
      default: function () {
        return this.questionType === "DSA" ? 60 : 30;
      },
    },
  },
  {
    _id: true,
  }
);

// ============================================================
// BUNDLE
// ============================================================

const bundleSchema = new Schema(
  {
    room: {
      type: Schema.Types.ObjectId,
      ref: "Room",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    bundleNumber: {
      type: Number,
      required: true,
      min: 1,
    },

    stage: {
      type: Number,
      required: true,
      min: 1,
      max: 25,
    },

    questions: {
      type: [bundleQuestionSchema],

      validate: {
        validator: function (questions) {
          return questions.length >= 4 && questions.length <= 6;
        },

        message:
          "A bundle must contain between 4 and 6 questions.",
      },
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    isLocked: {
      type: Boolean,
      default: false,
    },

    unlockLevel: {
      type: Number,
      default: 1,
      min: 1,
    },

    totalPoints: {
      type: Number,
      default: 0,
      min: 0,
    },
  },

  {
    timestamps: true,
  }
);

// ============================================================
// UNIQUE BUNDLE NUMBER
// ============================================================
//
// If bundle 1 can exist once per stage:
// room + stage + bundleNumber
//
// If bundle number must be globally unique inside room,
// change this back to:
// { room: 1, bundleNumber: 1 }
//
// ============================================================

bundleSchema.index(
  {
    room: 1,
    stage: 1,
    bundleNumber: 1,
  },
  {
    unique: true,
  }
);

bundleSchema.index({
  room: 1,
  stage: 1,
  isActive: 1,
});

bundleSchema.index({
  room: 1,
  bundleNumber: 1,
});

const Bundle = mongoose.model("Bundle", bundleSchema);

module.exports = Bundle;