const Problem = require("../models/problemModel");
const User = require('../models/userModel')
const Submission = require("../models/submission");
const { updateProblemStats } = require("../utils/updateProblemStats.js");
const { getLanguageById, submitBatch, submitToken } = require("../utils/problemUtility");

const submitCode = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.id;
    let { code, language } = req.body;

    // 1. Validation
    if (!userId || !code || !problemId || !language) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    // 2. Normalize language
    language = language.trim().toLowerCase();
    if (language === "cpp") language = "c++";

    // 3. Fetch problem
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    // 4. Create submission
    const submittedResult = await Submission.create({
      userId,
      problemId,
      code,
      language,
      status: "pending",
      testCasesTotal: problem.hiddenTestCases.length
    });

    // 5. Judge0 batch
    const languageId = getLanguageById(language);

    const submissions = problem.hiddenTestCases.map((tc) => ({
      source_code: code,
      language_id: languageId,
      stdin: tc.input,
      expected_output: tc.output
    }));

    const batchResponse = await submitBatch(submissions);
    const tokens = batchResponse.map((t) => t.token);
    const results = await submitToken(tokens);

    // 6. Evaluate
    let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = "accepted";
    let errorMessage = null;

    const normalize = (str = "") =>
  str.replace(/\r/g, "").trim();

status = "accepted"; // assume correct

for (let i = 0; i < results.length; i++) {
  const test = results[i];

  const expected = normalize(problem.hiddenTestCases[i].output);
  const actual = normalize(test.stdout);

  runtime += parseFloat(test.time || 0);
  memory = Math.max(memory, test.memory || 0);

  // ❌ Runtime / Compile Error
  if (test.status_id !== 3) {
    status = (test.status_id === 4) ? "error" : "wrong";
    errorMessage =
      test.stderr ||
      test.compile_output ||
      test.message ||
      "Execution Error";
    break;
  }

  // ❌ Wrong Answer
  if (actual !== expected) {
    status = "wrong";
    errorMessage = "Wrong Answer";
    break;
  }

  // ✅ Passed
  testCasesPassed++;
}

    // 7. Save submission
    submittedResult.status = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;
    submittedResult.errorMessage = errorMessage;

    await submittedResult.save();

    
// 8. Update user solved list + 🔥 STREAK LOGIC
if (status === "accepted") {
  try {
    const user = await User.findById(userId);

    const alreadySolved = user.solvedProblems.some(
      p => p.problem.toString() === problemId
    );

    // 🆕 First time solve
    if (!alreadySolved) {
      user.solvedProblems.push({
        problem: problemId,
        language,
        runtime,
        memory
      });
    } else {
      // 🔁 Update best performance
      const existing = user.solvedProblems.find(
        p => p.problem.toString() === problemId
      );

      if (runtime < existing.runtime) {
        existing.runtime = runtime;
      }

      existing.memory = memory;
      existing.language = language;
    }

    // =========================
    // 🔥 STREAK LOGIC START
    // =========================

    const today = new Date();
    const todayStr = today.toDateString();

    const lastSolved = user.lastActivityDate
      ? new Date(user.lastActivityDate).toDateString()
      : null;

    if (!lastSolved) {
      user.currentStreak = 1;
    } 
    else if (lastSolved === todayStr) {
      // already solved today → no change
    } 
    else {
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);

      if (
        new Date(user.lastActivityDate).toDateString() ===
        yesterday.toDateString()
      ) {
        user.currentStreak += 1;
      } else {
        user.currentStreak = 1;
      }
    }

    // update best streak
    user.bestStreak = Math.max(
      user.bestStreak,
      user.currentStreak
    );

    // update last solved date
    user.lastActivityDate = today;

    // =========================
    // 🔥 STREAK LOGIC END
    // =========================

    await user.save();

  } catch (err) {
    console.error("User update error:", err);
  }
}

    // 9. PROBLEM STATS (FIXED + SAFE)
const accepted = status === "accepted";
  
    let incrementSubmission = true;
    let incrementAccepted = false;

    if (accepted) {
      const previousAccepted = await Submission.exists({
        userId,
        problemId,
        status: "accepted",
        _id: { $ne: submittedResult._id } // important fix
      });

      incrementAccepted = !previousAccepted;
    }

    await updateProblemStats(problemId, {
      incrementSubmission: true,
      incrementAccepted
    });



    // 10. RESPONSE
    return res.status(201).json({
      accepted,
      firstAccepted: incrementAccepted,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory
    });

  } catch (err) {
    console.error("Global Submission Error:", err);
    return res.status(500).json({
      error: "Internal Server Error: " + err.message
    });
  }
}; 

const runCode = async (req, res) => {
    try {
        if (!req.result)
            return res.status(401).json({ message: "Unauthorized" });

        const problemId = req.params.id;
        let { code, language } = req.body;

        language = language.trim().toLowerCase();
        if (language === "cpp") language = "c++";

        const problem = await Problem.findById(problemId);
        if (!problem)
            return res.status(404).json({ message: "Problem not found" });

        const languageId = getLanguageById(language);

        const submissions = problem.visibleTestCases.map(tc => ({
            source_code: code,
            language_id: languageId,
            stdin: tc.input || ""
        }));

        

        const batchResponse = await submitBatch(submissions);
        const tokens = batchResponse.map(r => r.token);
        const testResults = await submitToken(tokens);

        const decode = (str) =>
            str ? Buffer.from(str, "base64").toString() : "";

        let passed = 0;
        let totalRuntime = 0;
        let maxMemory = 0;

        const normalize = (str) =>
    (str || "")
        .replace(/\r/g, "")
        .trim();

        const detailedResults = testResults.map((test, i) => {
            const expected = normalize(problem.visibleTestCases[i].output);
const actual = normalize(test.stdout);

const isAccepted =
    test.status_id === 3 &&
    actual === expected;

if (isAccepted) passed++;

            totalRuntime += parseFloat(test.time || 0);
            maxMemory = Math.max(maxMemory, test.memory || 0);

            return {
                stdin: problem.visibleTestCases[i].input,
                expected_output: problem.visibleTestCases[i].output,
                status_id: test.status_id,
                passed: isAccepted,
                stdout: test.stdout,
stderr: test.stderr,
compile_output: test.compile_output,
                runtime: parseFloat(test.time || 0),
                memory: parseFloat(test.memory || 0)
            };
        });

        res.status(200).json({
            success: passed === problem.visibleTestCases.length,
            totalTestCases: problem.visibleTestCases.length,
            passedTestCases: passed,
            testCases: detailedResults,
            runtime: totalRuntime,
            memory: maxMemory
        });
    } catch (err) {
        console.error("Run Code Error:", err);
        res.status(500).json({ error: err.message });
    }
};

module.exports = { submitCode, runCode };

