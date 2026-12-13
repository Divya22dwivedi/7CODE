const mongoose = require("mongoose");
const Problem = require("../models/problemModel");
const User = require("../models/userModel");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo");
const UserUnlockedProblem = require("../models/userUnlockedProblemModel");
const ProblemReaction = require("../models/problemReactionModel");
const { getLanguageById, submitBatch, submitToken } = require("../utils/problemUtility");

// ─── GET SINGLE PROBLEM (WITH 7CODEARENA ACCESS GUARD) ────────────────────────
const getProblemById = async (req, res) => {
  const { id } = req.params;

  try {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid or missing Problem ID format" });
    }

    const userId = req.result?._id;
    const userRole = req.result?.role;

    // 7CodeArena Access Guard: Problem must be unlocked in Battle Arena unless Admin
    if (userRole !== "admin" && userRole !== "super_admin") {
      const isUnlocked = await UserUnlockedProblem.exists({ userId, problemId: id });
      if (!isUnlocked) {
        return res.status(403).json({
          message: "Locked! You must encounter this problem in Battle Arena first to view it.",
        });
      }
    }

    const [problem, video, userReaction] = await Promise.all([
      Problem.findById(id)
        .select(
          `problemNumber title description difficulty tags companies package stage points 
           constraints timeComplexity spaceComplexity likesCount dislikesCount 
           acceptance submissions acceptedSubmissions firstAcceptedBy why hints interviewRelevance 
           similarProblems visibleTestCases startCode allowedLanguages timeLimit memoryLimit 
           isBattleReady minTimeToSolve maxTimeToSolve status`
        )
        .populate("similarProblems", "problemNumber title difficulty")
        .populate("firstAcceptedBy", "username profilePic") // Show who got first blood
        .lean(),

      SolutionVideo.findOne({ problemId: id }).lean(),

      userId
        ? ProblemReaction.findOne({ userId, problemId: id }).select("type").lean()
        : null,
    ]);

    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    const responseData = {
      ...problem,
      likes: problem.likesCount || 0,
      dislikes: problem.dislikesCount || 0,
      isLiked: userReaction?.type === "like",
      isDisliked: userReaction?.type === "dislike",
      why: { description: problem.why?.description || "" },
      hints: problem.hints || [],
      interviewRelevance: problem.interviewRelevance || "",
      similarProblems: problem.similarProblems || [],
      video: video
        ? {
            secureUrl: video.secureUrl,
            thumbnailUrl: video.thumbnailUrl,
            duration: video.duration,
          }
        : null,
    };

    return res.status(200).json(responseData);
  } catch (err) {
    console.error(`Get Problem Error (${id}):`, err);
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── GET ALL PROBLEMS (SHOW ONLY UNLOCKED FOR REGULAR USERS) ─────────────────
const getAllProblem = async (req, res) => {
  try {
    let {
      difficulty,
      tags,
      companies,
      stage,
      status, // Admin/Super Admin status filter
      search,
      page = 1,
      limit = 20,
      sort = "newest",
    } = req.query;

    const userId = req.result?._id;

    // Robust Admin / Super Admin Check
    const rawRole = String(req.result?.role || "").trim().toLowerCase();
    const isAdmin =
      rawRole === "admin" ||
      rawRole === "superadmin" ||
      rawRole === "super_admin" ||
      req.result?.isAdmin === true ||
      req.result?.isSuperAdmin === true;

    page = Math.max(1, Number(page));
    limit = Math.max(1, Number(limit));

    const query = {};

    // Regular users are restricted to unlocked & published problems.
    // Admin / Super Admin bypasses this completely and sees all created problems.
    if (!isAdmin) {
      const unlockedRecords = await UserUnlockedProblem.find({ userId })
        .select("problemId")
        .lean();

      const unlockedIds = unlockedRecords.map((r) => r.problemId);
      query._id = { $in: unlockedIds };
      query.status = "published";
    } else {
      // Admin / Super Admin filter by publication status
      if (status && status !== "all") {
        query.status = status;
      }
    }

    if (difficulty && difficulty !== "all") {
      query.difficulty = difficulty;
    }

    if (tags) {
      const tagsArray = tags.split(",").map((t) => t.trim());
      query.tags = { $in: tagsArray };
    }

    if (companies) {
      const companiesArray = companies.split(",").map((c) => c.trim());
      query.companies = { $in: companiesArray };
    }

    if (stage && stage !== "all" && !isNaN(Number(stage))) {
      query.stage = Number(stage);
    }

    if (search) {
      const regex = new RegExp(search.trim(), "i");
      const searchConditions = [
        { title: regex },
        { difficulty: regex },
        { tags: { $in: [regex] } },
        { package: regex }
      ];
      if (!isNaN(search)) {
        searchConditions.push(
          { stage: Number(search) },
          { problemNumber: Number(search) }
        );
      }
      query.$or = searchConditions;
    }

    let sortOption = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "number") sortOption = { problemNumber: 1 };

    let userStats = { currentStreak: 0, bestStreak: 0, lastSolvedDate: null };
    let activityMap = {};
    let stats = { today: 0, week: 0, month: 0, year: 0 };
    let solvedMap = new Map();

    if (userId) {
      const user = await User.findById(userId)
        .select("solvedProblems currentStreak bestStreak lastSolvedDate")
        .lean();

      const solved = user?.solvedProblems || [];
      const now = new Date();
      const todayStr = now.toDateString();
      const weekStart = new Date(now.getTime() - 6 * 24 * 60 * 60 * 1000);
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const yearStart = new Date(now.getFullYear(), 0, 1);

      solved.forEach((p) => {
        const d = new Date(p.solvedAt);
        const key = d.toISOString().split("T")[0];
        activityMap[key] = (activityMap[key] || 0) + 1;
        if (d.toDateString() === todayStr) stats.today++;
        if (d >= weekStart) stats.week++;
        if (d >= monthStart) stats.month++;
        if (d >= yearStart) stats.year++;

        const pId = (p.problem?._id || p.problem).toString();
        solvedMap.set(pId, {
          status: "accepted",
          solvedAt: p.solvedAt,
          language: p.language,
          runtime: p.runtime,
          memory: p.memory,
        });
      });

      userStats = {
        currentStreak: user?.currentStreak || 0,
        bestStreak: user?.bestStreak || 0,
        lastSolvedDate: user?.lastSolvedDate || null,
      };
    }

    const [problems, total] = await Promise.all([
      Problem.find(query)
        .select(
          "_id problemNumber title difficulty tags companies package stage acceptance submissions acceptedSubmissions points likesCount dislikesCount status isBattleReady"
        )
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Problem.countDocuments(query),
    ]);

    const updatedProblems = problems.map((p) => {
      const solvedData = solvedMap.get(p._id.toString());
      return {
        ...p,
        userStatus: solvedData?.status || null,
        solvedAt: solvedData?.solvedAt || null,
        language: solvedData?.language || null,
        runtime: solvedData?.runtime || null,
        memory: solvedData?.memory || null,
        likes: p.likesCount || 0,
        dislikes: p.dislikesCount || 0,
      };
    });

    return res.status(200).json({
      problems: updatedProblems,
      userStats,
      activityMap,
      stats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      totalProblems: total,
      hasMore: page * limit < total,
    });
  } catch (err) {
    console.error("Get All Problems Error:", err);
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── CREATE PROBLEM ───────────────────────────────────────────────────────────
const createProblem = async (req, res) => {
  const {
    problemNumber,
    title,
    description,
    difficulty,
    tags,
    companies = [],
    package = null,
    stage = 1,
    points = 10,
    constraints = "",
    timeComplexity,
    spaceComplexity,
    timeLimit = 1000,
    memoryLimit = 256,
    isBattleReady = true,
    minTimeToSolve = 5,
    maxTimeToSolve = 20,
    allowedLanguages = ["cpp", "java", "python"],
    judgeConfig,
    testCasesWeight,
    visibleTestCases = [],
    hiddenTestCases = [],
    largeTestCasesUrl = null,
    startCode = [],
    driverCode = [],
    referenceSolution = [],
    status = "published",
    isFeatured = false,
    why,
    hints,
    interviewRelevance,
    similarProblems,
  } = req.body;

  try {
    if (!title || !description) {
      return res.status(400).json({ message: "Title and Description are required" });
    }

    // Auto-assign sequential problemNumber if not supplied
    let assignedNumber = problemNumber;
    if (!assignedNumber) {
      const highestNumProblem = await Problem.findOne({}, { problemNumber: 1 })
        .sort({ problemNumber: -1 })
        .lean();
      assignedNumber = (highestNumProblem?.problemNumber || 0) + 1;
    }

    // JUDGE0 VALIDATION: ONLY RUN IF STATUS IS 'PUBLISHED'
    if (status === "published") {
      if (!Array.isArray(visibleTestCases) || visibleTestCases.length === 0) {
        return res.status(400).json({ message: "At least one visible test case is required to publish" });
      }

      if (!Array.isArray(hiddenTestCases) || hiddenTestCases.length === 0) {
        return res.status(400).json({ message: "At least one hidden test case is required to publish" });
      }

      if (!Array.isArray(referenceSolution) || referenceSolution.length === 0) {
        return res.status(400).json({ message: "Reference solution is required to validate against Judge0 before publishing" });
      }

      const allTestCases = [...visibleTestCases, ...hiddenTestCases];

      await Promise.all(
        referenceSolution.map(async ({ language, completeCode }) => {
          const languageId = getLanguageById(language);
          if (!languageId) throw new Error(`Unsupported judge language: ${language}`);

          const sanitizedCode = (completeCode || "").replace(/\\n/g, "\n");
          const submissions = allTestCases.map((tc) => ({
            source_code: sanitizedCode,
            language_id: languageId,
            stdin: tc.input,
            expected_output: tc.output,
          }));

          const submitResponse = await submitBatch(submissions);
          const tokens = submitResponse.map((item) => item.token);
          const results = await submitToken(tokens);

          for (let i = 0; i < results.length; i++) {
            const result = results[i];
            if (result.status_id !== 3) {
              const isHidden = i >= visibleTestCases.length;
              const index = isHidden ? i - visibleTestCases.length : i;
              throw new Error(
                `Reference solution (${language}) failed on ${isHidden ? "Hidden" : "Visible"} test case #${index + 1}. Error: ${
                  result.stderr || result.compile_output || "Wrong Answer"
                }`
              );
            }
          }
        })
      );
    }

    const newProblem = await Problem.create({
      problemNumber: assignedNumber,
      title: title.trim(),
      description: description.trim(),
      difficulty,
      tags: Array.isArray(tags) ? tags : [tags],
      companies: Array.isArray(companies) ? companies : [companies],
      package: package ? package.trim() : null,
      stage,
      points,
      constraints: constraints.trim(),
      timeComplexity: timeComplexity || { standard: "O(n)", custom: "" },
      spaceComplexity: spaceComplexity || { standard: "O(n)", custom: "" },
      timeLimit,
      memoryLimit,
      isBattleReady,
      minTimeToSolve,
      maxTimeToSolve,
      allowedLanguages,
      judgeConfig: judgeConfig || { comparator: "exact", floatPrecision: 0.000001, checkerCode: [] },
      testCasesWeight: testCasesWeight || { visibleTestWeight: 20, hiddenTestWeight: 80 },
      visibleTestCases,
      hiddenTestCases,
      largeTestCasesUrl,
      startCode,
      driverCode,
      referenceSolution,
      status,
      isFeatured,
      why: { description: why?.description?.trim() || "" },
      hints: Array.isArray(hints) ? hints.filter(Boolean) : [],
      interviewRelevance: interviewRelevance?.trim() || "",
      similarProblems: Array.isArray(similarProblems)
        ? similarProblems.filter((id) => mongoose.Types.ObjectId.isValid(id))
        : [],
      problemCreator: req.result?._id,
    });

    return res.status(201).json({
      message: status === "published"
        ? "Problem validated with Judge0 and published successfully"
        : `Problem saved as ${status} (Judge0 validation skipped)`,
      problem: newProblem,
    });
  } catch (err) {
    console.error("Create Problem Error:", err);
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── UPDATE PROBLEM (ADMIN) ──────────────────────────────────────────────────
const updateProblem = async (req, res) => {
  const { id } = req.params;

  try {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Problem ID" });
    }

    const existingProblem = await Problem.findById(id);
    if (!existingProblem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    const updatableFields = [
      "title", "description", "difficulty", "tags", "companies", "package", 
      "stage", "points", "constraints", "timeComplexity", "spaceComplexity", 
      "timeLimit", "memoryLimit", "isBattleReady", 
      "minTimeToSolve", "maxTimeToSolve", "allowedLanguages", "judgeConfig",
      "testCasesWeight", "visibleTestCases", "hiddenTestCases", "largeTestCasesUrl",
      "startCode", "driverCode", "referenceSolution", "status", "isFeatured",
      "why", "hints", "interviewRelevance", "similarProblems", "problemNumber"
    ];

    const updateData = {};
    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    const finalStatus = updateData.status !== undefined ? updateData.status : existingProblem.status;

    // JUDGE0 VALIDATION: ONLY RUN IF FINAL STATUS IS 'PUBLISHED'
    if (finalStatus === "published") {
      const codeChanged =
        updateData.referenceSolution !== undefined ||
        updateData.visibleTestCases !== undefined ||
        updateData.hiddenTestCases !== undefined;

      const publishingFromDraft = existingProblem.status !== "published";

      // Validate only if code/testcases changed or if transitioning from draft/in_review to published
      if (codeChanged || publishingFromDraft) {
        const allTestCases = [
          ...(updateData.visibleTestCases || existingProblem.visibleTestCases || []),
          ...(updateData.hiddenTestCases || existingProblem.hiddenTestCases || []),
        ];
        const solutions = updateData.referenceSolution || existingProblem.referenceSolution || [];

        if (allTestCases.length === 0 || solutions.length === 0) {
          return res.status(400).json({
            message: "Cannot publish without test cases and reference solutions"
          });
        }

        for (const { language, completeCode } of solutions) {
          const languageId = getLanguageById(language);
          if (languageId && completeCode) {
            const sanitizedCode = completeCode.replace(/\\n/g, "\n");
            const submissions = allTestCases.map((tc) => ({
              source_code: sanitizedCode,
              language_id: languageId,
              stdin: tc.input,
              expected_output: tc.output,
            }));

            const submitResult = await submitBatch(submissions);
            const results = await submitToken(submitResult.map((v) => v.token));

            for (const result of results) {
              if (result.status_id !== 3) {
                throw new Error(`Updated code validation failed: ${result.stderr || result.compile_output || "Wrong Answer"}`);
              }
            }
          }
        }
      }
    }

    const updated = await Problem.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      message: finalStatus === "published"
        ? "Problem validated and updated successfully"
        : `Problem updated as ${finalStatus} (Judge0 validation skipped)`,
      data: updated
    });
  } catch (err) {
    console.error("Update Problem Error:", err);
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── ATOMIC LIKE / DISLIKE HANDLERS (PRODUCTION SAFE) ────────────────────────
const toggleLike = async (req, res) => {
  const userId = req.result._id;
  const problemId = req.params.id;

  try {
    const existing = await ProblemReaction.findOne({ userId, problemId });

    if (existing && existing.type === "like") {
      await ProblemReaction.findByIdAndDelete(existing._id);
      const problem = await Problem.findByIdAndUpdate(
        problemId,
        { $inc: { likesCount: -1 } },
        { new: true }
      );
      return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: false, isDisliked: false });
    }

    if (existing && existing.type === "dislike") {
      existing.type = "like";
      await existing.save();
      const problem = await Problem.findByIdAndUpdate(
        problemId,
        { $inc: { likesCount: 1, dislikesCount: -1 } },
        { new: true }
      );
      return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: true, isDisliked: false });
    }

    await ProblemReaction.create({ userId, problemId, type: "like" });
    const problem = await Problem.findByIdAndUpdate(
      problemId,
      { $inc: { likesCount: 1 } },
      { new: true }
    );
    return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: true, isDisliked: false });
  } catch (err) {
    return res.status(500).json({ message: "Reaction update failed", error: err.message });
  }
};

const toggleDislike = async (req, res) => {
  const userId = req.result._id;
  const problemId = req.params.id;

  try {
    const existing = await ProblemReaction.findOne({ userId, problemId });

    if (existing && existing.type === "dislike") {
      await ProblemReaction.findByIdAndDelete(existing._id);
      const problem = await Problem.findByIdAndUpdate(
        problemId,
        { $inc: { dislikesCount: -1 } },
        { new: true }
      );
      return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: false, isDisliked: false });
    }

    if (existing && existing.type === "like") {
      existing.type = "dislike";
      await existing.save();
      const problem = await Problem.findByIdAndUpdate(
        problemId,
        { $inc: { dislikesCount: 1, likesCount: -1 } },
        { new: true }
      );
      return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: false, isDisliked: true });
    }

    await ProblemReaction.create({ userId, problemId, type: "dislike" });
    const problem = await Problem.findByIdAndUpdate(
      problemId,
      { $inc: { dislikesCount: 1 } },
      { new: true }
    );
    return res.json({ likes: problem.likesCount, dislikes: problem.dislikesCount, isLiked: false, isDisliked: true });
  } catch (err) {
    return res.status(500).json({ message: "Reaction update failed", error: err.message });
  }
};

// ─── SOLVED PROBLEMS BY USER ─────────────────────────────────────────────────
const solvedAllProblemByUser = async (req, res) => {
  try {
    const userId = req.result?._id;
    let { page = 1, limit = 20, sort = "newest" } = req.query;

    page = Math.max(1, Number(page));
    limit = Math.min(50, Math.max(1, Number(limit)));

    const user = await User.findById(userId).select("problemSolved").lean();
    const solvedIds = (user?.problemSolved || []).map((id) => id.toString());

    if (solvedIds.length === 0) {
      return res.status(200).json({ problems: [], totalProblems: 0, currentPage: page, totalPages: 0 });
    }

    const solvedSet = new Set(solvedIds);

    let sortOption = { createdAt: -1 };
    if (sort === "oldest") sortOption = { createdAt: 1 };
    if (sort === "title") sortOption = { title: 1 };
    if (sort === "difficulty") sortOption = { difficulty: 1 };

    const [problems, total] = await Promise.all([
      Problem.find({ _id: { $in: solvedIds } })
        .select("_id problemNumber title difficulty tags companies package stage submissions acceptance points")
        .sort(sortOption)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Problem.countDocuments({ _id: { $in: solvedIds } }),
    ]);

    const updatedProblems = problems.map((p) => ({
      ...p,
      userStatus: solvedSet.has(p._id.toString()) ? "accepted" : null,
    }));

    return res.status(200).json({
      problems: updatedProblems,
      totalProblems: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── SUBMISSION HISTORY FOR A PROBLEM ─────────────────────────────────────────
const submittedProblem = async (req, res) => {
  try {
    const userId = req.result?._id;
    const problemId = req.params.pid;

    if (!problemId || !mongoose.Types.ObjectId.isValid(problemId)) {
      return res.status(400).json({ message: "Invalid Problem ID" });
    }

    let { page = 1, limit = 20 } = req.query;
    page = Math.max(1, Number(page));
    limit = Math.min(50, Math.max(1, Number(limit)));

    const [submissions, total] = await Promise.all([
      Submission.find({ userId, problemId })
        .select("_id status language runtime memory createdAt")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Submission.countDocuments({ userId, problemId }),
    ]);

    const formatted = submissions.map((sub) => ({
      ...sub,
      verdict: sub.status === "Accepted" ? "✅ Accepted" : "❌ Failed",
    }));

    return res.status(200).json({
      submissions: formatted,
      totalSubmissions: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── FEATURED PROBLEMS ────────────────────────────────────────────────────────
const getFeaturedProblems = async (req, res) => {
  try {
    let { limit = 7 } = req.query;
    limit = Math.min(20, Math.max(1, Number(limit)));

    const problems = await Problem.find({ isFeatured: true, status: "published" })
      .select("_id problemNumber title difficulty stage package")
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    return res.status(200).json({ problems, count: problems.length });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── ADMIN GET SINGLE PROBLEM ────────────────────────────────────────────────
const getProblemForAdmin = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Problem ID" });
    }

    const problem = await Problem.findById(id)
      .populate("problemCreator", "username email")
      .populate("firstAcceptedBy", "username email")
      .lean();

    if (!problem) return res.status(404).json({ message: "Problem not found" });

    return res.status(200).json({ problem });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

// ─── DELETE PROBLEM ──────────────────────────────────────────────────────────
const deleteProblem = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid Problem ID" });
    }

    const problem = await Problem.findById(id);
    if (!problem) return res.status(404).json({ message: "Problem not found" });

    await Problem.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Problem and associated cascade records deleted successfully",
      deletedProblem: { id: problem._id, title: problem.title },
    });
  } catch (err) {
    return res.status(500).json({ message: err.message || "Internal Server Error" });
  }
};

module.exports = {
  getProblemById,
  getAllProblem,
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemForAdmin,
  getFeaturedProblems,
  solvedAllProblemByUser,
  submittedProblem,
  toggleLike,
  toggleDislike,
};