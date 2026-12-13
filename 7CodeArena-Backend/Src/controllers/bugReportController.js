
const BugReport = require("../models/bugReportModal");

exports.submitBugReport = async (req, res) => {
  try {
    const userId = req.result._id;

    const {
      contentType,   // "problem" or "mcq"
      contentId,     // problem._id
      issues,
      message
    } = req.body;

    // ✅ Basic validation
    if (!contentType || !contentId) {
      return res.status(400).json({
        message: "contentType and contentId are required"
      });
    }

    // ✅ Create report
    const report = await BugReport.create({
      contentType,
      contentId,
      user: userId,
      issues,
      message
    });

    return res.status(201).json({
      message: "Report submitted successfully",
      reportId: report._id
    });

  } catch (err) {
    console.error("Submit Report Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};