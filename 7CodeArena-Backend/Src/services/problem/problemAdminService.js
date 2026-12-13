const { getLanguageById, submitBatch, submitToken } = require("../../utils/problemUtility");

const Problem = require("../../models/problemModel");

const mongoose = require("mongoose");

const createProblem = async (req, res) => {

  const {
    title,
    description,
    difficulty,
    tags,
    companies,
    constraints,
    timeComplexity,
    spaceComplexity,
    visibleTestCases,
    hiddenTestCases,
    referenceSolution,
    startCode,
    stage = 1,
    // 🔥 FEATURE FIELDS
    isFeatured = false,
    // 🔥 NEW FIELDS
    why,
    hints,
    interviewRelevance,
    similarProblems,
  } = req.body;

  try {

    /* ───────────────────────────── */
    /* ✅ BASIC VALIDATION */
    if (!title || !description) {
      return res.status(400).json({
        message: "Title and Description are required"
      });
    }

    if (!startCode || startCode.length !== 2) {
      return res.status(400).json({
        message: "Start code must contain exactly 2 languages"
      });
    }

    /* ───────────────────────────── */
    /* ✅ NEW FIELDS VALIDATION */

    // WHY
    const safeWhy = {
      description: why?.description?.trim() || ""
    };

    // HINTS
    const safeHints = Array.isArray(hints)
      ? hints.filter(h => h && h.trim() !== "")
      : [];

    // INTERVIEW
    const safeInterviewRelevance = interviewRelevance?.trim() || "";

    // SIMILAR PROBLEMS (ObjectId check)
    let safeSimilarProblems = [];
    if (Array.isArray(similarProblems)) {
      safeSimilarProblems = similarProblems.filter(id =>
        mongoose.Types.ObjectId.isValid(id)
      );
    }

    /* ───────────────────────────── */
    /* ✅ ENUM VALIDATION */

    const validDifficulties = ['Basic', 'Easy', 'Medium', 'Hard'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({
        message: "Invalid difficulty value"
      });
    }

    const validTags = [
      'Basic', 'Arrays', 'Sliding Window & Two Pointer', 'Strings',
      '2D Arrays(Matrix)', 'Searching & Sorting', 'Backtracking',
      'Linked List', 'Double Linked List', 'Stacks', 'Queues',
      'Stacks & Queues', 'Recursion', 'Greedy', 'Tree',
      'Binary Trees', 'Binary Search Trees(BST)', 'Heaps',
      'Hashing', 'Heaps & Hashing', 'Graphs', 'Tries',
      'DP', 'Bit Manipulation', 'Segment Trees'
    ];

    const validCompanies = [
      'Accenture','Accolite','Adobe','Agoda','Airbnb','Alibaba','Amazon',
      'American Express','Anduril','Apple','Arcesium','Arista Networks',
      'Autodesk','Axon','BlackRock','Bloomberg','Booking.com','ByteDance',
      'Capital One','Cisco','Citadel','Coinbase','Coupang','Databricks',
      'Deloitte','Directi','DocuSign','DoorDash','Dropbox','Dunzo','eBay',
      'EPAM Systems','Expedia','Facebook','Flipkart','Goldman Sachs','Google',
      'Grab','Hudson River Trading','Huawei','IBM','Infosys','Intuit',
      'Jane Street','JPMorgan Chase','LinkedIn','Lyft','MakeMyTrip',
      'MathWorks','Media.net','Meta','Microsoft','MongoDB','Morgan Stanley',
      'Moonfrog Labs','Netflix','Nvidia','Nutanix','Ola Cabs','OpenAI',
      'Oracle','Optiver','OYO Rooms','Palantir','Palo Alto Networks',
      'PayPal','Paytm','PhonePe','Pinterest','Pubmatic','Qualcomm','Quikr',
      'Reddit','Rippling','Robinhood','Roku','Rubrik','Salesforce','Samsung',
      'Sapient','ServiceNow','Snap','Snapdeal','Snowflake','SoFi','Spotify',
      'Squarepoint Capital','Stripe','Swiggy','Tata Consultancy Services',
      'Tencent','Tesla','TikTok','Times Internet','Twilio','Two Sigma',
      'Uber','Visa','Walmart Labs','Wayfair','Waymo','Wells Fargo','X',
      'Yahoo','Yandex','Yelp','Zoho','Zomato'
    ];

    const tagArray = Array.isArray(tags) ? tags : [tags];
    for (const tag of tagArray) {
      if (!validTags.includes(tag)) {
        return res.status(400).json({
          message: `Invalid tag: ${tag}`
        });
      }
    }

    let companyArray = [];
    if (companies !== undefined) {
      companyArray = Array.isArray(companies) ? companies : [companies];
      for (const company of companyArray) {
        if (!validCompanies.includes(company)) {
          return res.status(400).json({
            message: `Invalid company: ${company}`
          });
        }
      }
    }

    /* ───────────────────────────── */
    /* ✅ STAGE VALIDATION */

    if (stage < 1 || stage > 25) {
      return res.status(400).json({
        message: "Stage must be between 1 and 25"
      });
    }

    const validComplexity = [
      "O(1)",
      "O(log n)",
      "O(√n)",
      "O(n)",
      "O(n log n)",
      "O(n²)",
      "O(n³)",
      "O(2ⁿ)",
      "O(n!)"
    ];

    if (timeComplexity && !validComplexity.includes(timeComplexity)) {
      return res.status(400).json({
        message: "Invalid time complexity"
      });
    }

    if (spaceComplexity && !validComplexity.includes(spaceComplexity)) {
      return res.status(400).json({
        message: "Invalid space complexity"
      });
    }

    /* ───────────────────────────── */
    /* ✅ FEATURE VALIDATION */

    /* ───────────────────────────── */
    /* ✅ TEST CASE VALIDATION */

    const safeVisible = visibleTestCases || [];
    const safeHidden = hiddenTestCases || [];

    const safeStartCode =
      startCode?.length === 2
        ? startCode
        : [
            { language: 'C++', initialCode: '' },
            { language: 'Java', initialCode: '' },
          ];

    if (safeVisible.length === 0 || safeHidden.length === 0) {
      return res.status(400).json({
        message: "At least one visible and one hidden test case required"
      });
    }

    const allTestCases = [...safeVisible, ...safeHidden];

    /* ───────────────────────────── */
    /* ✅ REFERENCE SOLUTION VALIDATION */

    if (!referenceSolution || referenceSolution.length !== 2) {
      return res.status(400).json({
        message: "Reference solution must contain exactly 2 languages"
      });
    }

    /* ───────────────────────────── */
    /* ✅ JUDGE0 VALIDATION (PARALLEL) */

    await Promise.all(
      referenceSolution.map(async ({ language, completeCode }) => {

        const languageId = getLanguageById(language);

        if (!languageId) {
          throw new Error(`Unsupported language: ${language}`);
        }

        const sanitizedCode = (completeCode || '').replace(/\\n/g, '\n');

        const submissions = allTestCases.map((testcase) => ({
          source_code: sanitizedCode,
          language_id: languageId,
          stdin: testcase.input,
          expected_output: testcase.output
        }));

        const submitResponse = await submitBatch(submissions);
        const tokens = submitResponse.map((item) => item.token);
        const results = await submitToken(tokens);

        for (let i = 0; i < results.length; i++) {

          const result = results[i];

          if (result.status_id !== 3) {

            const isHidden = i >= safeVisible.length;
            const caseType = isHidden ? "Hidden" : "Visible";
            const index = isHidden ? i - safeVisible.length : i;

            throw new Error(
              `Reference solution (${language}) failed on ${caseType} test case #${index}.\n` +
              (result.stderr ||
                result.compile_output ||
                "Wrong Answer")
            );
          }
        }
      })
    );

    /* ───────────────────────────── */
    /* ✅ CREATE PROBLEM */

    const newProblem = await Problem.create({
      title,
      description,
      difficulty,
      tags: tagArray,
      companies: companyArray,
      stage,
      visibleTestCases: safeVisible,
      hiddenTestCases: safeHidden,
      referenceSolution,
      startCode: safeStartCode,
      isFeatured,
      constraints,
      timeComplexity,
      spaceComplexity,
      why: safeWhy,
      hints: safeHints,
      interviewRelevance: safeInterviewRelevance,
      similarProblems: safeSimilarProblems,
      problemCreator: req.result?._id
    });

    return res.status(201).json({
      message: "Problem validated and created successfully",
      problem: newProblem
    });

  } catch (err) {

    console.error("Create Problem Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const updateProblem = async (req, res) => {

  const { id } = req.params;

  const {
    title,
    description,
    difficulty,
    tags,
    companies,
    stage,
    visibleTestCases,
    hiddenTestCases,
    referenceSolution,
    isFeatured,
    why,
    hints,
    interviewRelevance,
    similarProblems,
    constraints,
    timeComplexity,
    spaceComplexity,
  } = req.body;

  try {

    /* ───────────────────────────── */
    /* ✅ BASIC VALIDATION */

    if (!id) {
      return res.status(400).json({ message: "Missing ID Field" });
    }

    const existingProblem = await Problem.findById(id);

    if (!existingProblem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    /* ───────────────────────────── */
    /* ✅ NEW FIELD VALIDATION */

    if (why !== undefined) {

      if (!why || Array.isArray(why)) {
        return res.status(400).json({ message: "Why must be an object" });
      }

      if (why.description && typeof why.description !== "string") {
        return res.status(400).json({ message: "Why description must be a string" });
      }
    }

    if (interviewRelevance && typeof interviewRelevance !== "string") {
      return res.status(400).json({ message: "Interview relevance must be a string" });
    }

    let normalizedHints = hints;

    if (hints !== undefined) {

      const arr = Array.isArray(hints) ? hints : [hints];

      for (const h of arr) {

        if (typeof h !== "string") {
          return res.status(400).json({
            message: "Each hint must be a string"
          });
        }
      }

      normalizedHints = arr.map(h => h.trim()).filter(Boolean);
    }

    if (similarProblems !== undefined) {

      if (!Array.isArray(similarProblems)) {
        return res.status(400).json({ message: "Similar problems must be an array" });
      }

      for (const pid of similarProblems) {

        if (!mongoose.Types.ObjectId.isValid(pid)) {
          return res.status(400).json({ message: `Invalid problem id: ${pid}` });
        }

        const exists = await Problem.exists({ _id: pid });

        if (!exists) {
          return res.status(400).json({ message: `Problem not found: ${pid}` });
        }
      }
    }

    /* ───────────────────────────── */
    /* ✅ ENUM VALIDATIONS */

    const validDifficulties = ['Basic', 'Easy', 'Medium', 'Hard'];

    if (difficulty && !validDifficulties.includes(difficulty)) {
      return res.status(400).json({ message: "Invalid difficulty value" });
    }

    const validTags = [
      'Basic', 'Arrays', 'Sliding Window & Two Pointer', 'Strings',
      '2D Arrays(Matrix)', 'Searching & Sorting', 'Backtracking',
      'Linked List', 'Double Linked List', 'Stacks', 'Queues',
      'Stacks & Queues', 'Recursion', 'Greedy', 'Tree',
      'Binary Trees', 'Binary Search Trees(BST)', 'Heaps',
      'Hashing', 'Heaps & Hashing', 'Graphs', 'Tries',
      'DP', 'Bit Manipulation', 'Segment Trees'
    ];

    const validCompanies = [
      'Accenture','Accolite','Adobe','Agoda','Airbnb','Alibaba','Amazon',
      'American Express','Anduril','Apple','Arcesium','Arista Networks',
      'Autodesk','Axon','BlackRock','Bloomberg','Booking.com','ByteDance',
      'Capital One','Cisco','Citadel','Coinbase','Coupang','Databricks',
      'Deloitte','Directi','DocuSign','DoorDash','Dropbox','Dunzo','eBay',
      'EPAM Systems','Expedia','Facebook','Flipkart','Goldman Sachs','Google',
      'Grab','Hudson River Trading','Huawei','IBM','Infosys','Intuit',
      'Jane Street','JPMorgan Chase','LinkedIn','Lyft','MakeMyTrip',
      'MathWorks','Media.net','Meta','Microsoft','MongoDB','Morgan Stanley',
      'Moonfrog Labs','Netflix','Nvidia','Nutanix','Ola Cabs','OpenAI',
      'Oracle','Optiver','OYO Rooms','Palantir','Palo Alto Networks',
      'PayPal','Paytm','PhonePe','Pinterest','Pubmatic','Qualcomm','Quikr',
      'Reddit','Rippling','Robinhood','Roku','Rubrik','Salesforce','Samsung',
      'Sapient','ServiceNow','Snap','Snapdeal','Snowflake','SoFi','Spotify',
      'Squarepoint Capital','Stripe','Swiggy','Tata Consultancy Services',
      'Tencent','Tesla','TikTok','Times Internet','Twilio','Two Sigma',
      'Uber','Visa','Walmart Labs','Wayfair','Waymo','Wells Fargo','X',
      'Yahoo','Yandex','Yelp','Zoho','Zomato'
    ];

    if (tags) {

      const tagArray = Array.isArray(tags) ? tags : [tags];

      for (const tag of tagArray) {

        if (!validTags.includes(tag)) {
          return res.status(400).json({ message: `Invalid tag: ${tag}` });
        }
      }
    }

    if (companies) {

      const companyArray = Array.isArray(companies) ? companies : [companies];

      for (const company of companyArray) {

        if (!validCompanies.includes(company)) {
          return res.status(400).json({
            message: `Invalid company: ${company}`
          });
        }
      }
    }

    if (stage !== undefined && (stage < 1 || stage > 25)) {
      return res.status(400).json({
        message: "Stage must be between 1 and 25"
      });
    }

    /* ───────────────────────────── */
    /* ✅ FEATURE VALIDATION */

    const validComplexity = [
      "O(1)",
      "O(log n)",
      "O(√n)",
      "O(n)",
      "O(n log n)",
      "O(n²)",
      "O(n³)",
      "O(2ⁿ)",
      "O(n!)"
    ];

    if (timeComplexity && !validComplexity.includes(timeComplexity)) {
      return res.status(400).json({ message: "Invalid time complexity" });
    }

    if (spaceComplexity && !validComplexity.includes(spaceComplexity)) {
      return res.status(400).json({ message: "Invalid space complexity" });
    }

    /* ───────────────────────────── */
    /* ✅ PREPARE TEST CASES */

    const allTestCases = [
      ...(visibleTestCases || []),
      ...(hiddenTestCases || [])
    ];

    if (allTestCases.length > 50) {
      return res.status(400).json({
        message: "Too many test cases (max 50 allowed)"
      });
    }

    /* ───────────────────────────── */
    /* ✅ CONDITIONAL JUDGE0 VALIDATION */

    const shouldValidateCode =
      referenceSolution &&
      Array.isArray(referenceSolution) &&
      allTestCases.length > 0;

    if (shouldValidateCode) {

      if (referenceSolution.length !== 2) {
        return res.status(400).json({
          message: "Reference solution must have exactly 2 languages"
        });
      }

      for (const { language, completeCode } of referenceSolution) {

        const languageId = getLanguageById(language);

        if (!languageId) {
          throw new Error(`Unsupported language: ${language}`);
        }

        const sanitizedCode = (completeCode || '').replace(/\\n/g, '\n');

        const submissions = allTestCases.map((testcase) => ({
          source_code: sanitizedCode,
          language_id: languageId,
          stdin: testcase.input,
          expected_output: testcase.output
        }));

        const submitResult = await submitBatch(submissions);
        const tokens = submitResult.map((v) => v.token);
        const results = await submitToken(tokens);

        for (let i = 0; i < results.length; i++) {

          const result = results[i];

          if (result.status_id !== 3) {

            const isHidden = i >= (visibleTestCases?.length || 0);

            throw new Error(
              `Reference solution failed on ${
                isHidden ? "Hidden" : "Visible"
              } test case.\n${
                result.stderr || result.compile_output || "Wrong Answer"
              }`
            );
          }
        }
      }
    }

    /* ───────────────────────────── */
    /* ✅ BUILD UPDATE OBJECT */

    const updateData = {};

    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (constraints !== undefined) updateData.constraints = constraints.trim();

    if (interviewRelevance !== undefined) {
      updateData.interviewRelevance = interviewRelevance.trim();
    }

    if (difficulty !== undefined) updateData.difficulty = difficulty;

    if (tags !== undefined) {
      updateData.tags = Array.isArray(tags) ? tags : [tags];
    }

    if (companies !== undefined) {
      updateData.companies = Array.isArray(companies) ? companies : [companies];
    }

    if (stage !== undefined) updateData.stage = stage;
    if (why !== undefined) updateData.why = why;

    if (hints !== undefined) {
      updateData.hints = normalizedHints;
    }

    if (similarProblems !== undefined) updateData.similarProblems = similarProblems;

    if (timeComplexity !== undefined) {
      updateData.timeComplexity = timeComplexity;
    }

    if (spaceComplexity !== undefined) {
      updateData.spaceComplexity = spaceComplexity;
    }

    if (visibleTestCases !== undefined)
      updateData.visibleTestCases = visibleTestCases;

    if (hiddenTestCases !== undefined)
      updateData.hiddenTestCases = hiddenTestCases;

    if (referenceSolution !== undefined)
      updateData.referenceSolution = referenceSolution;

    /* 🔥 FEATURE FLAGS CLEANING */

    if (isFeatured !== undefined) {
      updateData.isFeatured = isFeatured;
    }

    /* ───────────────────────────── */
    /* ✅ UPDATE DB */

    const updatedProblem = await Problem.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    return res.status(200).json({
      data: updatedProblem
    });

  } catch (err) {

    console.error("Update Problem Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const deleteProblem = async (req, res) => {

  const { id } = req.params;

  try {

    /* ───────────────────────────── */
    /* ✅ VALIDATION */

    if (!id) {
      return res.status(400).json({
        message: "Problem ID is required"
      });
    }

    // Prevent MongoDB crash on invalid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid Problem ID"
      });
    }

    /* ───────────────────────────── */
    /* 🔍 CHECK EXISTENCE FIRST */

    const problem = await Problem.findById(id);

    if (!problem) {
      return res.status(404).json({
        message: "Problem not found or already deleted"
      });
    }

    /* ───────────────────────────── */
    /* 🔥 OPTIONAL: DELETE RELATED DATA */

    // If you have submissions collection
    // await Submission.deleteMany({ problemId: id });

    /* ───────────────────────────── */
    /* ❗ HARD DELETE */

    await Problem.findByIdAndDelete(id);

    /* ───────────────────────────── */
    /* ✅ RESPONSE */

    return res.status(200).json({
      message: "Problem deleted successfully",
      deletedProblem: {
        id: problem._id,
        title: problem.title
      }
    });

  } catch (err) {

    console.error("Delete Problem Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

const getProblemForAdmin = async (req, res) => {

  const { id } = req.params;

  try {

    /* ───────────────────────────── */
    /* ✅ VALIDATION */

    if (!id) {
      return res.status(400).json({
        message: "Problem ID is required"
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid Problem ID"
      });
    }

    /* ───────────────────────────── */
    /* 🔍 FETCH */

    const problem = await Problem.findById(id)
      // 🔥 OPTIONAL: include creator info
      .populate("problemCreator", "username email")
      .lean();

    /* ───────────────────────────── */
    /* ❌ NOT FOUND */

    if (!problem) {
      return res.status(404).json({
        message: "Problem not found"
      });
    }

    /* ───────────────────────────── */
    /* 🚀 RESPONSE */

    return res.status(200).json({
      problem
    });

  } catch (err) {

    console.error("Get Admin Problem Error:", err);

    return res.status(500).json({
      message: err.message || "Internal Server Error"
    });
  }
};

module.exports = {
  createProblem,
  updateProblem,
  deleteProblem,
  getProblemForAdmin
};
