const mongoose = require('mongoose');
const { Schema } = mongoose;

const certificationTrackSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Role', 'Skill'],
      required: true,
      default: 'Skill',
      index: true,
    },
    level: {
      type: String,
      enum: ['Basic', 'Intermediate', 'Advanced', 'Role'],
      default: 'Basic',
    },
    iconText: {
      type: String,
      default: '</>',
      trim: true,
      maxLength: 10,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    skillsCovered: {
      type: [String],
      default: [],
    },
    durationMinutes: {
      type: Number,
      required: true,
      min: 5,
      max: 240,
      default: 45,
    },
    passingPercentage: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
      default: 70,
    },
    cooldownHours: {
      type: Number,
      min: 0,
      default: 24,
    },
    maxTabSwitches: {
      type: Number,
      min: 1,
      default: 5,
    },
    mcqConfig: {
      count: {
        type: Number,
        min: 0,
        default: 5,
      },
      mcqIds: [
        {
          type: Schema.Types.ObjectId,
          ref: 'MCQ',
        },
      ],
      categories: {
        type: [String],
        default: [],
      },
      difficulty: {
        type: [String],
        enum: ['Basic', 'Easy', 'Medium', 'Hard'],
        default: [],
      },
    },
    dsaConfig: {
      count: {
        type: Number,
        min: 0,
        default: 1,
      },
      problemIds: [
        {
          type: Schema.Types.ObjectId,
          ref: 'problem',
        },
      ],
      difficulty: {
        type: [String],
        enum: ['Basic', 'Easy', 'Medium', 'Hard'],
        default: [],
      },
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'user',
    },
  },
  { timestamps: true }
);

const CertificationTrack = mongoose.model('CertificationTrack', certificationTrackSchema);

module.exports = CertificationTrack;
