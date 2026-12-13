const mongoose = require('mongoose');
const { Schema } = mongoose;

const bugReportSchema = new Schema({

  contentType: {
    type: String,
    enum: ["problem", "mcq"], // ✅ FIXED
    required: true
  },

  contentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    refPath: "contentType"
  },

  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "user",
    required: true
  },

  issues: {
    type: [String],
    default: []
  },

  message: {
    type: String,
    trim: true,
    maxLength: 1000,
    default: ""
  },

  status: {
    type: String,
    enum: ["open", "reviewed", "resolved"],
    default: "open"
  }

}, { timestamps: true });

/* ✅ Validation */
bugReportSchema.pre("save", async function () {
  if (this.issues.length === 0 && !this.message) {
    throw new Error("Report must contain issue or message");
  }
});

/* ✅ Indexes */
bugReportSchema.index({ contentId: 1 });
bugReportSchema.index({ user: 1 });

module.exports = mongoose.model('BugReport', bugReportSchema);