const mongoose = require('mongoose');
const { Schema } = mongoose;

const certifyQuestionSchema = new Schema(
  {
    track: {
      type: Schema.Types.ObjectId,
      ref: 'CertificationTrack',
      required: true,
      index: true,
    },
    kind: {
      type: String,
      enum: ['MCQ', 'CODING'],
      required: true,
      default: 'MCQ',
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['Basic', 'Easy', 'Medium', 'Hard'],
      default: 'Basic',
    },
    points: {
      type: Number,
      min: 1,
      default: 10,
    },
    explanation: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },

    // MCQ Fields
    question: {
      type: String,
      trim: true,
      default: '',
    },
    questionType: {
      type: String,
      enum: ['Single Select', 'Multi Select'],
      default: 'Single Select',
    },
    options: {
      type: [String],
      default: [],
    },
    correctAnswer: {
      type: [Number],
      default: [],
    },

    // Coding Fields
    title: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      default: '',
    },
    constraints: {
      type: String,
      default: '',
    },
    allowedLanguages: {
      type: [String],
      default: ['python', 'javascript', 'cpp', 'java'],
    },
    timeLimit: {
      type: Number,
      default: 1000,
    },
    memoryLimit: {
      type: Number,
      default: 256,
    },
    visibleTestCases: [
      {
        input: { type: String, default: '' },
        output: { type: String, default: '' },
        explanation: { type: String, default: '' },
      },
    ],
    hiddenTestCases: [
      {
        input: { type: String, default: '' },
        output: { type: String, default: '' },
      },
    ],
    startCode: [
      {
        language: { type: String, required: true },
        initialCode: { type: String, default: '' },
      },
    ],

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'user',
    },
  },
  { timestamps: true }
);

certifyQuestionSchema.index({ track: 1, kind: 1, isActive: 1 });

const CertifyQuestion = mongoose.model('CertifyQuestion', certifyQuestionSchema);

module.exports = CertifyQuestion;
