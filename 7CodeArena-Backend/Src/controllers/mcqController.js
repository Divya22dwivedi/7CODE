const MCQ = require('../models/mcqModel');
const User = require("../models/userModel");
const { getMCQsByCategoryService } = require("../services/mcqService");

const VALID_CATEGORIES = [
  "DSA", "Aptitude", "Reasoning", "FullStack", "CyberSecurity", "Testing", 
  "English", "DBMS", "CN", "OS", "OOPS", "SQL", "Puzzle", "HLD", "LLD", 
  "DevOps", "Cloud", "AI", "DataScience"
];

// ✅ Get MCQs (with dynamic filters including questionType)
exports.getMCQs = async (req, res) => {
  try {
    const { categories, category, difficulty, stage, tags, isFeatured, search, questionType } = req.query;
    const userId = req.result?._id;

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    let filter = { isActive: true }; 

    if (categories) {
      filter.category = { $in: categories.split(',') };
    } else if (category) {
      filter.category = category;
    }

    if (difficulty) filter.difficulty = difficulty;
    if (stage) filter.stage = parseInt(stage, 10);
    if (questionType) filter.questionType = questionType; // Single Select or Multi Select
    
    if (tags) {
      const tagList = tags.split(',');
      filter.tags = { $in: tagList }; 
    }

    if (isFeatured) filter.isFeatured = isFeatured === 'true';

    if (search) {
      filter.$or = [
        { question: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    let sortCriteria = { createdAt: -1 }; 
    if (req.query.sort === 'oldest') sortCriteria = { createdAt: 1 };

    const [mcqs, total] = await Promise.all([
      MCQ.find(filter)
        .sort(sortCriteria)
        .skip(skip)
        .limit(limit)
        .lean(),
      MCQ.countDocuments(filter)
    ]);

    let contextualQuestions = mcqs;

    if (userId) {
      const userProfile = await User.findById(userId).lean();
      
      if (userProfile && userProfile.mcqSolved && userProfile.mcqSolved.length > 0) {
        const progressMap = new Map(
          userProfile.mcqSolved
            .filter(item => item && item.mcq) 
            .map(item => [item.mcq.toString(), item])
        );

        contextualQuestions = mcqs.map((q) => {
          const userHistory = progressMap.get(q._id.toString());
          if (userHistory) {
            return {
              ...q,
              userStatus: userHistory.isCorrect ? "correct" : "incorrect",
              userWrongAttempts: userHistory.wrongAttempts || []
            };
          }
          
          return { ...q, userStatus: null, userWrongAttempts: [] };
        });
      } else {
        contextualQuestions = mcqs.map(q => ({ ...q, userStatus: null, userWrongAttempts: [] }));
      }
    } else {
      contextualQuestions = mcqs.map(q => ({ ...q, userStatus: null, userWrongAttempts: [] }));
    }

    // Strip correct answers before sending
    contextualQuestions = contextualQuestions.map(q => {
      delete q.correctAnswer;
      delete q.explanation;
      return q;
    });

    return res.status(200).json({
      success: true,
      totalQuestions: total,              
      page,
      totalPages: Math.ceil(total / limit),
      questions: contextualQuestions, 
    });

  } catch (err) {
    return res.status(500).json({
      success: false,
      message: err.message || "An error occurred while fetching MCQs."
    });
  }
};

// ✅ Get MCQ by ID
exports.getMCQByUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Fetch the active question and exclude sensitive fields
    const mcq = await MCQ.findOne({ _id: id, isActive: true })
      .select('-correctAnswer -explanation') 
      .lean();

    if (!mcq) {
      return res.status(404).json({ success: false, message: "MCQ not found or is no longer available" });
    }

    return res.status(200).json({ success: true, mcq });

  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ success: false, message: "Invalid problem identifier format." });
    }
    return res.status(500).json({ success: false, message: err.message || "An unexpected system error occurred." });
  }
};

// ✅ Get MCQ By Category
exports.getMcqByCategory = async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;

    if (!category) return res.status(400).json({ success: false, message: "Category parameter is required." });
    if (!VALID_CATEGORIES.includes(category)) {
      return res.status(422).json({ success: false, message: `Invalid category requested.` });
    }

    const result = await getMCQsByCategoryService({ category, page, limit });

    // Strip sensitive fields
    const sanitizedMcqs = result.mcqs.map(({ correctAnswer, explanation, ...rest }) => rest);

    return res.status(200).json({
      success: true,
      currentPage: result.currentPage,
      totalPages: result.totalPages,
      hasMore: result.hasMore,
      mcqs: sanitizedMcqs
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "An internal server error occurred while retrieving questions." });
  }
};
 
// ✅ Create MCQ
exports.createMCQ = async (req, res) => {
  try {
    const creatorId = req.result?._id;
    if (!creatorId) return res.status(401).json({ success: false, message: "Unauthorized: Problem creator identity missing." });

    const newMcq = new MCQ({
      ...req.body,
      problemCreator: creatorId
    });

    await newMcq.save();

    return res.status(201).json({ success: true, message: "MCQ problem successfully created", mcq: newMcq });

  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(422).json({ success: false, message: "Database validation failed", errors: Object.values(err.errors).map(e => e.message) });
    }
    return res.status(500).json({ success: false, message: err.message || "An unexpected error occurred." });
  }
};

// ✅ Update MCQ (Admin)
exports.updateMCQ = async (req, res) => {
  try {
    const { id } = req.params;

    const mcq = await MCQ.findById(id);
    if (!mcq) return res.status(404).json({ success: false, message: "MCQ not found" });

    const protectedFields = ['firstAcceptedBy', 'problemCreator', 'totalSubmissions', 'totalCorrect', 'acceptance'];
    protectedFields.forEach(field => {
      if (field in req.body) delete req.body[field];
    });

    if (req.body.options && req.body.options.length !== 4) {
      return res.status(400).json({ success: false, message: "Exactly 4 options required" });
    }

    if (req.body.category && req.body.category !== mcq.category && !req.body.tags) {
      mcq.tags = [];
    }

    Object.keys(req.body).forEach((key) => {
      mcq[key] = req.body[key];
    });

    await mcq.save();

    return res.status(200).json({ success: true, message: "MCQ updated successfully", mcq });

  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(422).json({ success: false, message: "Update validation failed", errors: Object.values(err.errors).map(e => e.message) });
    }
    return res.status(500).json({ success: false, message: err.message || "An unexpected system error occurred." });
  }
};

// ✅ Delete MCQ
exports.deleteMCQ = async (req, res) => {
  try {
    const { id } = req.params;
    const mcq = await MCQ.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true, runValidators: true }
    );

    if (!mcq) return res.status(404).json({ success: false, message: "MCQ not found" });
    return res.status(200).json({ success: true, message: "MCQ deleted successfully (Archived)" });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Get Featured MCQs
exports.getFeaturedMCQs = async (req, res) => {
  try {
    const { category, difficulty, limit = 7 } = req.query;

    let filter = { isFeatured: true, isActive: true };
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const sampleSize = parseInt(limit, 10) || 7;

    const mcqs = await MCQ.aggregate([
      { $match: filter },
      { $sample: { size: sampleSize } },
      { $project: { correctAnswer: 0, explanation: 0 } }
    ]);

    return res.status(200).json({ success: true, count: mcqs.length, mcqs });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Submit MCQ Answer (UPDATED FOR MULTI-SELECT & ARRAYS)
exports.submitMCQAnswer = async (req, res) => {
  try {
    const mcqId = req.params.id;
    // selectedOptions should be an array, e.g., [1], or [0, 2] for multi-select
    const { selectedOptions } = req.body; 
    const userId = req.result?._id;

    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized: User session missing" });

    // Normalize to array if frontend sends a single number directly
    const submittedAnswers = Array.isArray(selectedOptions) ? selectedOptions : [selectedOptions];

    const mcq = await MCQ.findOne({ _id: mcqId, isActive: true });
    if (!mcq) return res.status(404).json({ success: false, message: "MCQ not found or unavailable" });

    // Compare arrays to determine correctness
    const isCorrect = 
      submittedAnswers.length === mcq.correctAnswer.length &&
      submittedAnswers.every(val => mcq.correctAnswer.includes(val));

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User profile not found" });

    if (!user.mcqSolved) user.mcqSolved = [];

    let existingAttempt = user.mcqSolved.find(item => item.mcq && item.mcq.toString() === mcqId.toString());

    if (existingAttempt) {
      if (!existingAttempt.isCorrect) {
        if (isCorrect) {
          existingAttempt.isCorrect = true;
        } else {
          if (!existingAttempt.wrongAttempts) existingAttempt.wrongAttempts = [];
          
          // Stringify the array for unique checking inside user history
          const attemptString = JSON.stringify(submittedAnswers.sort());
          const alreadyExists = existingAttempt.wrongAttempts.some(
            attempt => JSON.stringify([...attempt].sort()) === attemptString
          );

          if (!alreadyExists) {
            existingAttempt.wrongAttempts.push(submittedAnswers);
          }
        }
      }
      existingAttempt.solvedAt = new Date();
    } else {
      user.mcqSolved.push({
        mcq: mcqId,
        isCorrect: isCorrect,
        wrongAttempts: !isCorrect ? [submittedAnswers] : [],
        solvedAt: new Date()
      });
    }

    user.markModified('mcqSolved');

    mcq.totalSubmissions = (mcq.totalSubmissions || 0) + 1;
    if (isCorrect) mcq.totalCorrect = (mcq.totalCorrect || 0) + 1;
    mcq.acceptance = Math.round(((mcq.totalCorrect || 0) / mcq.totalSubmissions) * 10000) / 100;

    if (isCorrect && !mcq.firstAcceptedBy) mcq.firstAcceptedBy = userId;

    await Promise.all([ user.save(), mcq.save() ]);

    const updatedRecord = user.mcqSolved.find(item => item.mcq && item.mcq.toString() === mcqId.toString());

    return res.status(200).json({
      success: true,
      isCorrect,
      pointsAwarded: isCorrect ? (mcq.points || 0) : 0,
      correctAnswer: mcq.correctAnswer, // Revealed after submission
      explanation: mcq.explanation,
      attemptsHistory: updatedRecord ? (updatedRecord.wrongAttempts || []) : (!isCorrect ? [submittedAnswers] : []),
      analytics: {
        acceptanceRate: mcq.acceptance,
        totalGlobalSubmissions: mcq.totalSubmissions
      }
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || "Error occurred during submission evaluation." });
  }
};

// ✅ Get MCQs solved by user
exports.getMCQsSolvedByUser = async (req, res) => {
  try {
    const userId = req.result?._id;
    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized access" });

    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const userHistory = await User.findById(userId)
      .select({ mcqSolved: { $slice: [skip, limit] } })
      .populate({
        path: "mcqSolved.mcq",
        match: { isActive: true }, 
        select: "question options difficulty category points tags acceptance stage questionType minTime maxTime powerUps"
      })
      .lean();

    if (!userHistory) return res.status(404).json({ success: false, message: "User history data not found" });

    const totalDoc = await User.findById(userId).select('mcqSolved').lean();
    const totalAttempts = totalDoc?.mcqSolved?.length || 0;

    const sanitizedHistory = userHistory.mcqSolved.filter(item => item.mcq !== null);

    return res.status(200).json({
      success: true,
      count: sanitizedHistory.length,
      total: totalAttempts,
      page,
      totalPages: Math.ceil(totalAttempts / limit),
      solved: sanitizedHistory
    });

  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// ✅ Mark First Accepted 
exports.markFirstAccepted = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.result?._id;

    if (!userId) return res.status(401).json({ success: false, message: "Unauthorized" });

    const mcq = await MCQ.findOneAndUpdate(
      { _id: id, firstAcceptedBy: null, isActive: true },
      { $set: { firstAcceptedBy: userId } },
      { new: true, runValidators: true }
    ).lean();

    if (!mcq) {
      const exists = await MCQ.exists({ _id: id });
      if (!exists) return res.status(404).json({ success: false, message: "MCQ not found" });
      return res.status(409).json({ success: false, message: "Conflict: First accepted claimed by another user." });
    }

    return res.status(200).json({ success: true, message: "Congratulations! You were the first to solve this." });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};