const MCQ = require("../models/mcqModel");

exports.getMCQsByCategoryService = async ({ category, page, limit }) => {
  const sanitizedPage = Math.max(1, parseInt(page, 10) || 1);
  const sanitizedLimit = Math.max(1, parseInt(limit, 10) || 10);
  const skip = (sanitizedPage - 1) * sanitizedLimit;

  const filter = { 
    category,
    isActive: true 
  };

  const [mcqs, total] = await Promise.all([
    MCQ.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(sanitizedLimit)
      .lean(),
    MCQ.countDocuments(filter)
  ]);

  const totalPages = Math.ceil(total / sanitizedLimit);

  return {
    mcqs,
    currentPage: sanitizedPage,
    totalPages,
    hasMore: sanitizedPage < totalPages
  };
};