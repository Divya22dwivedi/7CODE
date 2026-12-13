const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    action: {
      type: String,
      required: true,
      index: true,
    },
    emailId: {
      type: String,
      index: true,
    },
    username: String,
    ip: {
      type: String,
      index: true,
    },
    userAgent: String,
    success: {
      type: Boolean,
      index: true,
    },
    reason: String,
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

/* Performance Compound Indexes */
auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ ip: 1, success: 1, createdAt: -1 });

/* Auto-delete logs after 90 days (TTL Index doubles as ascending index) */
auditLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 90 }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);