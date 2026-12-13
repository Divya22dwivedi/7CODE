const judgeDSASubmission = async ({
  problem,
  code,
  language,
}) => {
  console.warn(
    "⚠️ DSA judge not connected yet:",
    problem?._id,
    language
  );

  return {
    correct: false,
    passedTests: 0,
    totalTests: 0,
  };
};

module.exports = judgeDSASubmission;
