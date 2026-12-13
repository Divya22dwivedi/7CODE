const mongoose = require("mongoose");

const helpArticleSchema = new mongoose.Schema({
    title: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    category: { type: String, required: true },
    content: { type: String, required: true }, // HTML or Markdown
    tags: [String],
    views: { type: Number, default: 0 },
    isPromoted: { type: Boolean, default: false },
    helpful: { type: Number, default: 0 },
    notHelpful: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model("HelpArticle", helpArticleSchema);