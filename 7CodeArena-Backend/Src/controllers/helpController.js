const HelpArticle = require("../models/helpArticle");
const redisClient = require("../config/redis");

const CACHE_KEY = "help:articles";
const CACHE_TTL = 3600; // 1 hour

// Reusable Cache Clear Helper
const clearHelpCache = async () => {
    try {
        const keys = await redisClient.keys(`${CACHE_KEY}:*`);
        if (keys.length > 0) {
            await redisClient.del(keys);
            console.log(`🧹 Cleared ${keys.length} help article cache segments.`);
        }
        await redisClient.del(CACHE_KEY);
    } catch (err) {
        console.error("Redis help article cache clear error:", err.message);
    }
};

// CREATE Article
exports.createArticle = async (req, res) => {
  try {
    const article = await HelpArticle.create(req.body);
    await clearHelpCache();
    res.status(201).json(article);
  } catch (err) {
    if (err.code === 11000) {
        return res.status(400).json({ msg: "An article with this slug already exists." });
    }
    res.status(500).json({ msg: err.message });
  }
};

// UPDATE Article (NEW)
exports.updateArticle = async (req, res) => {
  try {
    const allowedUpdates = [
        'title', 
        'slug', 
        'category', 
        'content', 
        'tags', 
        'isPromoted', 
        'helpful', 
        'notHelpful', 
        'isActive'
    ];
    
    const updates = {};
    allowedUpdates.forEach(field => {
        if (req.body[field] !== undefined) {
            updates[field] = req.body[field];
        }
    });

    const article = await HelpArticle.findByIdAndUpdate(
        req.params.id,
        { $set: updates },
        { new: true, runValidators: true }
    );

    if (!article) return res.status(404).json({ msg: "Article not found" });

    await clearHelpCache();
    res.json({ success: true, message: "Article updated successfully", data: article });
  } catch (err) {
    if (err.code === 11000) {
        return res.status(400).json({ msg: "An article with this slug already exists." });
    }
    res.status(500).json({ msg: err.message });
  }
};

// DELETE Article (NEW)
exports.deleteArticle = async (req, res) => {
  try {
    const article = await HelpArticle.findByIdAndDelete(req.params.id);
    if (!article) return res.status(404).json({ msg: "Article not found" });

    await clearHelpCache();
    res.json({ success: true, message: "Article deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// GET All Articles (With Caching)
exports.getAllArticles = async (req, res) => {
  try {
    const cacheKey = `${CACHE_KEY}:all`;
    const cachedData = await redisClient.get(cacheKey);
    if (cachedData) {
        return res.json(JSON.parse(cachedData));
    }

    const articles = await HelpArticle.find().sort({ createdAt: -1 });
    
    await redisClient.set(cacheKey, JSON.stringify(articles), { EX: CACHE_TTL });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// GET Article by Slug
exports.getArticleBySlug = async (req, res) => {
  try {
    const article = await HelpArticle.findOne({ slug: req.params.slug });
    if (!article) return res.status(404).json({ msg: "Article not found" });

    article.views += 1;
    await article.save();

    res.json(article);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// GET Articles by Category
exports.getArticlesByCategory = async (req, res) => {
  try {
    const articles = await HelpArticle.find({ category: req.params.category });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// SEARCH Articles
exports.searchArticles = async (req, res) => {
  try {
    const q = req.query.q || "";
    const results = await HelpArticle.find({
      $or: [
        { title: { $regex: q, $options: "i" } },
        { tags: { $in: [q] } }
      ]
    });
    res.json(results);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// GET Promoted Articles
exports.getPromotedArticles = async (req, res) => {
  try {
    const articles = await HelpArticle.find({ isPromoted: true });
    res.json(articles);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

// MARK Helpful / Not Helpful
exports.markHelpful = async (req, res) => {
  try {
    const { slug, helpful } = req.body;
    const article = await HelpArticle.findOne({ slug });
    if (!article) return res.status(404).json({ msg: "Article not found" });

    if (helpful) article.helpful += 1;
    else article.notHelpful += 1;

    await article.save();
    res.json(article);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};