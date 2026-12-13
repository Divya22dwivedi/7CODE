const Problem = require("../models/problemModel");

exports.updateProblemStats = async (problemId, isAccepted, shouldCount = true) => {
  try {


    const problem = await Problem.findById(problemId);

    const accepted = status === "accepted";

// check FIRST ACCEPTED globally (NOT per user)
let incrementSubmission = true;
let incrementAccepted = false;

if (accepted) {
  const problemDoc = await Problem.findById(problemId).select("firstAcceptedBy");

  const isFirstEverAC = !problemDoc.firstAcceptedBy;

  if (isFirstEverAC) {
    // set first accepted solver
    await Problem.findByIdAndUpdate(problemId, {
      firstAcceptedBy: userId
    });

    incrementAccepted = true;
  } else {
    incrementAccepted = false;
  }
}

    if (!problem) return;

    if (shouldCount) {
      problem.submissions += 1;
    }

    if (isAccepted) {
      problem.acceptedSubmissions += 1;
    }

    if (problem.submissions > 0) {
      problem.acceptance =
        (problem.acceptedSubmissions / problem.submissions) * 100;
    }


    await problem.save();
  } catch (err) {
    console.error("Stats update error:", err);
  }
};