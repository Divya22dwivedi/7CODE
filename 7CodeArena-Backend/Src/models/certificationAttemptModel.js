const mongoose = require('mongoose');
const { Schema } = mongoose;

const attemptMcqSchema = new Schema(
  {
    question: {
      type: Schema.Types.ObjectId,
      refPath: 'mcqQuestions.sourceModel',
      required: true,
    },
    sourceModel: {
      type: String,
      enum: ['MCQ', 'CertifyQuestion'],
      default: 'MCQ',
    },
    points: {
      type: Number,
      default: 10,
    },
    selectedOptions: {
      type: [Number],
      default: [],
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
    earnedPoints: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const attemptDsaSchema = new Schema(
  {
    problem: {
      type: Schema.Types.ObjectId,
      refPath: 'dsaQuestions.sourceModel',
      required: true,
    },
    sourceModel: {
      type: String,
      enum: ['problem', 'CertifyQuestion'],
      default: 'problem',
    },
    points: {
      type: Number,
      default: 20,
    },
    code: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      default: 'javascript',
    },
    passedTestCases: {
      type: Number,
      default: 0,
    },
    totalTestCases: {
      type: Number,
      default: 0,
    },
    earnedPoints: {
      type: Number,
      default: 0,
    },
    verdict: {
      type: String,
      enum: ['not_attempted', 'accepted', 'wrong', 'error'],
      default: 'not_attempted',
    },
    errorMessage: {
      type: String,
      default: null,
    },
  },
  { _id: false }
);

const certificationAttemptSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      index: true,
    },
    track: {
      type: Schema.Types.ObjectId,
      ref: 'CertificationTrack',
      required: true,
      index: true,
    },
    candidateName: {
      type: String,
      trim: true,
      required: true,
    },
    status: {
      type: String,
      enum: ['IN_PROGRESS', 'EVALUATING', 'PASSED', 'FAILED', 'EXPIRED'],
      default: 'IN_PROGRESS',
      index: true,
    },
    mcqQuestions: {
      type: [attemptMcqSchema],
      default: [],
    },
    dsaQuestions: {
      type: [attemptDsaSchema],
      default: [],
    },
    startedAt: {
      type: Date,
      required: true,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: null,
    },
    autoSubmitted: {
      type: Boolean,
      default: false,
    },
    tabSwitchCount: {
      type: Number,
      default: 0,
    },
    earnedScore: {
      type: Number,
      default: 0,
    },
    totalScore: {
      type: Number,
      default: 0,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    nextRetryAt: {
      type: Date,
      default: null,
    },
    certificate: {
      type: Schema.Types.ObjectId,
      ref: 'Certificate',
      default: null,
    },
  },
  { timestamps: true }
);

certificationAttemptSchema.index({ user: 1, track: 1, createdAt: -1 });

const CertificationAttempt = mongoose.model('CertificationAttempt', certificationAttemptSchema);

module.exports = CertificationAttempt;
