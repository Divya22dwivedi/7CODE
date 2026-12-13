const mongoose = require('mongoose');
const { Schema } = mongoose;

const certificateSchema = new Schema(
  {
    certificateId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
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
    },
    attempt: {
      type: Schema.Types.ObjectId,
      ref: 'CertificationAttempt',
      required: true,
      unique: true,
    },
    recipientName: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      trim: true,
    },
    trackTitle: {
      type: String,
      required: true,
      trim: true,
    },
    trackSlug: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: ['Role', 'Skill'],
      default: 'Skill',
    },
    level: {
      type: String,
      default: 'Basic',
    },
    skillsCovered: {
      type: [String],
      default: [],
    },
    scorePercentage: {
      type: Number,
      required: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'REVOKED'],
      default: 'ACTIVE',
      index: true,
    },
    revokedReason: {
      type: String,
      default: null,
    },
    verificationUrl: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

certificateSchema.index(
  { user: 1, track: 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'ACTIVE' },
  }
);

const Certificate = mongoose.model('Certificate', certificateSchema);

module.exports = Certificate;
