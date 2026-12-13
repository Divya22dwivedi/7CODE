const Problem = require("../../models/problemModel");
const User = require("../../models/userModel");
const Submission = require("../../models/submission");
const SolutionVideo = require("../../models/solutionVideo");
const mongoose = require("mongoose");

const getProblemById = async (req, res) => {

  const { id } = req.params;

  try {

    if (!id) {
      return res.status(400).json({ message: "Missing Problem ID" });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Problem ID format" });
    }

    const userId = req.result?._id;

    const [problem, video] = await Promise.all([

      Problem.findById(id)
        .select(
          `title description difficulty tags companies acceptance submissions stage 
           visibleTestCases startCode referenceSolution points constraints 
           timeComplexity spaceComplexity likedBy dislikedBy 
           why hints interviewRelevance similarProblems`
        )
        .populate("similarProblems", "title difficulty")
        .lean(),

      SolutionVideo.findOne({ problemId: id }).lean()

    ]);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    /* ───────────────────────────── */
    /* 🔥 LIKE/DISLIKE LOGIC */

    const likes = problem.likedBy?.length || 0;
    const dislikes = problem.dislikedBy?.length || 0;

    const isLiked = userId
      ? problem.likedBy?.some(id => id.toString() === userId.toString())
      : false;

    const isDisliked = userId
      ? problem.dislikedBy?.some(id => id.toString() === userId.toString())
      : false;

    /* ❌ remove raw arrays */

    const { likedBy, dislikedBy, ...rest } = problem;

    /* ───────────────────────────── */
    /* 🎬 RESPONSE */

    const responseData = {
      ...rest,

      // ✅ likes
      likes,
      dislikes,
      isLiked,
      isDisliked,

      // ✅ WHY (safe)
      why: {
        description: problem.why?.description || ""
      },

      // ✅ HINTS
      hints: problem.hints || [],

      // ✅ INTERVIEW
      interviewRelevance: problem.interviewRelevance || "",

      // ✅ SIMILAR
      similarProblems: problem.similarProblems || [],

      // ✅ VIDEO
      video: video
        ? {
            secureUrl: video.secureUrl,
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration
          }
        : null
    };

    return res.status(200).json(responseData);

  } catch (err) {

    console.error(`Get Problem Error (${id}):`, err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const getAllProblem = async (req, res) => {

  try {

    /* ───────────────────────────── */
    /* ✅ EXTRACT + SANITIZE QUERY */

    let {
      difficulty,
      tags,
      companies,
      stage,
      search,
      page = 1,
      limit = 20,
      sort = "all"
    } = req.query;

    const userId = req.result?._id;

    page = Math.max(1, Number(page));
    limit = Math.min(50, Math.max(1, Number(limit)));

    /* ───────────────────────────── */
    /* ✅ BUILD QUERY */

    const query = {};

    // Difficulty
    if (difficulty && difficulty !== "all") {
      query.difficulty = difficulty;
    }

    // Tags (multi)
    if (tags) {
      const tagsArray = tags.split(",").map(t => t.trim());
      query.tags = { $in: tagsArray };
    }

    // Companies (multi)
    if (companies) {
      const companiesArray = companies.split(",").map(c => c.trim());
      query.companies = { $in: companiesArray };
    }

    // Stage
    if (stage && stage !== "all") {
      const stageNum = Number(stage);
      if (!isNaN(stageNum)) {
        query.stage = stageNum;
      }
    }

    /* ───────────────────────────── */
    /* 🔍 SEARCH (OPTIMIZED) */

    if (search) {

      const regex = new RegExp(search.trim(), "i");

      const searchConditions = [
        { title: regex },
        { difficulty: regex }
      ];

      // tag search
      searchConditions.push({ tags: { $in: [regex] } });

      // numeric search (stage)
      if (!isNaN(search)) {
        searchConditions.push({ stage: Number(search) });
      }

      query.$or = searchConditions;
    }

    /* ───────────────────────────── */
    /* 🔥 SORTING */

    let sortOption = { createdAt: -1 };

    if (sort === "newest") sortOption = { createdAt: -1 };
    else if (sort === "oldest") sortOption = { createdAt: 1 };

    /* ───────────────────────────── */
    /* ✅ QUERY EXECUTION (PARALLEL) */

    let solvedMap = new Map();

    let userStats = {
      currentStreak: 0,
      bestStreak: 0,
      lastSolvedDate: null
    };

    let activityMap = {};

    let stats = {
      today: 0,
      week: 0,
      month: 0,
      year: 0
    };

    if (userId) {

      const user = await User.findById(userId)
        .select("solvedProblems currentStreak bestStreak lastSolvedDate")
        .lean();

      const solved = user?.solvedProblems || [];

      // ================================
      // 🔥 1. BUILD HEATMAP + STATS
      // ================================

      const now = new Date();

      const todayStr = now.toDateString();

      const weekStart = new Date();
      weekStart.setDate(now.getDate() - 6);

      const monthStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        1
      );

      const yearStart = new Date(
        now.getFullYear(),
        0,
        1
      );

      solved.forEach(p => {

        const d = new Date(p.solvedAt);
        const key = d.toISOString().split("T")[0];

        // 🔥 heatmap
        activityMap[key] = (activityMap[key] || 0) + 1;

        // 🔥 stats
        if (d.toDateString() === todayStr) stats.today++;
        if (d >= weekStart) stats.week++;
        if (d >= monthStart) stats.month++;
        if (d >= yearStart) stats.year++;
      });

      // ✅ build solved map
      (user?.solvedProblems || []).forEach(p => {

        const problemId = (p.problem?._id || p.problem).toString();

        solvedMap.set(problemId, {
          status: "accepted",
          solvedAt: p.solvedAt,
          language: p.language,
          runtime: p.runtime,
          memory: p.memory
        });
      });

      // ✅ attach streak data
      userStats = {
        currentStreak: user?.currentStreak || 0,
        bestStreak: user?.bestStreak || 0,
        lastSolvedDate: user?.lastSolvedDate || null
      };
    }

    const [problems, total] = await Promise.all([

      Problem.find(query)
        .select('_id title difficulty tags companies acceptance stage submissions likedBy dislikedBy')
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Problem.countDocuments(query)

    ]);

    const updatedProblems = problems.map(p => {

      const solvedData = solvedMap.get(p._id.toString());

      const isLiked = userId
        ? p.likedBy?.some(id => id.toString() === userId.toString())
        : false;

      const isDisliked = userId
        ? p.dislikedBy?.some(id => id.toString() === userId.toString())
        : false;

      const { likedBy, dislikedBy, ...rest } = p;

      return {
        ...rest,
        userStatus: solvedData?.status || null,
        solvedAt: solvedData?.solvedAt || null,
        language: solvedData?.language || null,
        runtime: solvedData?.runtime || null,
        memory: solvedData?.memory || null,
        likes: likedBy?.length || 0,
        dislikes: dislikedBy?.length || 0,
        isLiked,
        isDisliked
      };
    });

    /* ───────────────────────────── */
    /* ✅ RESPONSE */

    return res.status(200).json({

      problems: updatedProblems,
      userStats,
      activityMap,
      stats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalProblems: total,
      hasMore: page * limit < total

    });

  } catch (err) {

    console.error("Get All Problems Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const solvedAllProblemByUser = async (req, res) => {

  try {

    /* ───────────────────────────── */
    /* ✅ AUTH CHECK */

    if (!req.result || !req.result._id) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    const userId = req.result._id;

    /* ───────────────────────────── */
    /* ✅ QUERY PARAMS (PAGINATION) */

    let { page = 1, limit = 20, sort = "newest" } = req.query;

    page = Math.max(1, Number(page));
    limit = Math.min(50, Math.max(1, Number(limit)));

    /* ───────────────────────────── */
    /* 🔍 FETCH USER (ONLY IDS FIRST) */

    const user = await User.findById(userId)
      .select("problemSolved")
      .lean();

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    const solvedIds = user.problemSolved || [];

    /* ───────────────────────────── */
    /* ⚡ EARLY RETURN (NO DATA) */

    if (solvedIds.length === 0) {
      return res.status(200).json({
        problems: [],
        totalProblems: 0,
        currentPage: page,
        totalPages: 0
      });
    }

    /* ───────────────────────────── */
    /* 🔥 SORTING */

    let sortOption = { createdAt: -1 };

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "title") {
      sortOption = { title: 1 };
    } else if (sort === "difficulty") {
      sortOption = { difficulty: 1 };
    }

    /* ───────────────────────────── */
    /* 🚀 FETCH PROBLEMS */

    const [problems, total] = await Promise.all([

      Problem.find({ _id: { $in: solvedIds } })
        .select("_id title difficulty tags companies stage submissions acceptance")
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Problem.countDocuments({ _id: { $in: solvedIds } })

    ]);

    const updatedProblems = problems.map(p => ({
      ...p,
      userStatus: solvedSet.has(p._id.toString()) ? "accepted" : null
    }));

    /* ───────────────────────────── */
    /* ✅ RESPONSE */

    return res.status(200).json({

      problems: updatedProblems,
      totalProblems: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total

    });

  } catch (err) {

    console.error("Solved Problems Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const getFeaturedProblems = async (req, res) => {

  try {

    /* ───────────────────────────── */
    /* ✅ QUERY PARAMS */

    let { limit = 7 } = req.query;

    limit = Math.min(20, Math.max(1, Number(limit)));

    const now = new Date();

    /* ───────────────────────────── */
    /* 🔍 QUERY */

    const problems = await Problem.find({
      isFeatured: true,
    })
      .select('_id title')
      .sort({
        createdAt: -1
      })
      .limit(limit)
      .lean();

    /* ───────────────────────────── */
    /* ✅ RESPONSE */

    return res.status(200).json({
      problems,
      count: problems.length
    });

  } catch (err) {

    console.error("Featured Problems Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const submittedProblem = async (req, res) => {

  try {

    /* ───────────────────────────── */
    /* ✅ AUTH CHECK */

    if (!req.result || !req.result._id) {
      return res.status(401).json({
        message: "Unauthorized"
      });
    }

    const userId = req.result._id;
    const problemId = req.params.pid;

    /* ───────────────────────────── */
    /* ✅ VALIDATION */

    if (!problemId) {
      return res.status(400).json({
        message: "Problem ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(problemId)) {
      return res.status(400).json({
        message: "Invalid Problem ID"
      });
    }

    /* ───────────────────────────── */
    /* ✅ PAGINATION */

    let { page = 1, limit = 20 } = req.query;

    page = Math.max(1, Number(page));
    limit = Math.min(50, Math.max(1, Number(limit)));

    /* ───────────────────────────── */
    /* 🚀 QUERY (PARALLEL) */

    const [submissions, total] = await Promise.all([

      Submission.find({ userId, problemId })
        .select(
          "_id status language runtime memory createdAt"
        )
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Submission.countDocuments({ userId, problemId })

    ]);

    /* ───────────────────────────── */
    /* ⚡ EARLY RESPONSE */

    if (submissions.length === 0) {
      return res.status(200).json({
        submissions: [],
        totalSubmissions: 0,
        currentPage: page,
        totalPages: 0
      });
    }

    /* ───────────────────────────── */
    /* 📊 OPTIONAL ENHANCEMENT */

    const formatted = submissions.map(sub => ({
      ...sub,
      verdict:
        sub.status === "Accepted"
          ? "✅ Accepted"
          : "❌ Failed"
    }));

    /* ───────────────────────────── */
    /* ✅ RESPONSE */

    return res.status(200).json({

      submissions: formatted,
      totalSubmissions: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total

    });

  } catch (err) {

    console.error("Submitted Problem Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

module.exports = {
  getProblemById,
  getAllProblem,
  solvedAllProblemByUser,
  getFeaturedProblems,
  submittedProblem
};
