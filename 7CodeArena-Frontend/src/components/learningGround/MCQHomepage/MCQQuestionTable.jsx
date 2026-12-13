import React, { useState, useEffect } from "react";
import axiosClient from "../../../utils/axiosClient";

function QuestionTable({ finalQuestions, lastQuestionRef, getDifficultyColor, loading }) {
  const [revealedExplanations, setRevealedExplanations] = useState({});
  const [revealedSubmissions, setRevealedSubmissions] = useState({});
  const [isSubmitting, setIsSubmitting] = useState({});
  const [liveMetrics, setLiveMetrics] = useState({});

  // Core component tracking state layers
  const [submissionStatuses, setSubmissionStatuses] = useState({});
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [evaluatedOptions, setEvaluatedOptions] = useState({});
  const [submissionHistory, setSubmissionHistory] = useState({});

  // Hydrate global database state on component mount / data change
  useEffect(() => {
    if (!finalQuestions || finalQuestions.length === 0) return;

    const initialStatuses = {};
    const initialHistory = {};
    const initialEvaluations = {};
    const initialSelections = {};

    finalQuestions.forEach((q) => {
      // 1. Sync global solved status ("correct" or "incorrect")
      const currentStatus = q.userStatus || (q.mcqSolved && q.mcqSolved.status);
      if (currentStatus) {
        initialStatuses[q._id] = currentStatus;
      }

      // 2. Hydrate unique sequential incorrect choice history list straight from your DB array
      const dbWrongAttempts = q.userWrongAttempts || (q.mcqSolved && q.mcqSolved.wrongAttempts) || [];
      initialHistory[q._id] = dbWrongAttempts;

      // 3. Rebuild targeted UI option color codes based on database history paths
      if (!initialEvaluations[q._id]) initialEvaluations[q._id] = {};
      
      dbWrongAttempts.forEach((attempt) => {
        // Normalize: Check if attempt is an object containing an option key, or a raw index number
        const optIdx = attempt && typeof attempt === "object" ? attempt.option : attempt;
        if (optIdx !== undefined && optIdx !== null) {
          initialEvaluations[q._id][optIdx] = "incorrect";
        }
      });

      // 4. Highlight the correct choice if they've already cleared this challenge
      if (currentStatus === "correct" && q.correctAnswer !== undefined) {
        initialEvaluations[q._id][q.correctAnswer] = "correct";
        initialSelections[q._id] = q.correctAnswer;
      } else if (q.userSelectedOption !== undefined) {
        // Preserve user selected option if they haven't gotten it correct yet but made an attempt
        initialSelections[q._id] = q.userSelectedOption;
      }
    });

    setSubmissionStatuses(initialStatuses);
    setSubmissionHistory(initialHistory);
    setEvaluatedOptions(initialEvaluations);
    setSelectedAnswers(initialSelections);
  }, [finalQuestions]);

  const handleOptionChange = (questionId, optionIndex) => {
    if (submissionStatuses[questionId] === "correct") return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
  };

  const toggleExplanation = (questionId) => {
    setRevealedExplanations((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const toggleSubmissions = (questionId) => {
    setRevealedSubmissions((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleDatabaseSubmit = async (questionId) => {
    const selectedOpt = selectedAnswers[questionId];
    if (selectedOpt === undefined) return;

    setIsSubmitting((prev) => ({ ...prev, [questionId]: true }));

    try {
      const response = await axiosClient.post(`/mcq/submit/${questionId}`, {
        selectedOption: selectedOpt,
      });

      const data = response.data;

      if (data.success) {
        const isCorrectResult = data.isCorrect;

        // 1. Set root verification state
        setSubmissionStatuses((prev) => ({
          ...prev,
          [questionId]: isCorrectResult ? "correct" : "incorrect",
        }));

        // 2. Tag this specific targeted option variant index with evaluation response
        setEvaluatedOptions((prev) => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            [selectedOpt]: isCorrectResult ? "correct" : "incorrect"
          }
        }));

        // 3. Directly sync the unified, ordered global array returned from the backend controller
        if (data.attemptsHistory) {
          setSubmissionHistory((prev) => ({
            ...prev,
            [questionId]: data.attemptsHistory
          }));
        } else {
          setSubmissionHistory((prev) => {
            const historyList = prev[questionId] || [];
            
            // Avoid duplicate pushing objects/indices directly
            const alreadyAttempted = historyList.some(item => {
              const opt = item && typeof item === "object" ? item.option : item;
              return opt === selectedOpt;
            });

            if (!alreadyAttempted && !isCorrectResult) {
              const dynamicNewAttempt = {
                option: selectedOpt,
                submittedAt: new Date().toISOString()
              };
              return { ...prev, [questionId]: [...historyList, dynamicNewAttempt] };
            }
            return prev;
          });
        }

        // 4. Force selection focus update if correct
        if (isCorrectResult) {
          setSelectedAnswers((prev) => ({ ...prev, [questionId]: selectedOpt }));
        }

        setLiveMetrics((prev) => ({
          ...prev,
          [questionId]: {
            acceptance: data.analytics?.acceptanceRate || data.acceptanceRate,
            totalSubmissions: data.analytics?.totalGlobalSubmissions || data.totalGlobalSubmissions,
          },
        }));
      } else {
        alert(data.message || "Submission evaluation rejected.");
      }
    } catch (err) {
      console.error("Database submission error:", err);
    } finally {
      setIsSubmitting((prev) => ({ ...prev, [questionId]: false }));
    }
  };

  const handleReportQuestion = async (questionId) => {
    const reason = prompt("Please enter your reason for reporting this question:");
    if (!reason) return;
    try {
      await axiosClient.post(`/mcq/report/${questionId}`, { reason });
      alert("Thank you. The question has been flagged for review.");
    } catch (err) {
      alert("Could not process report flag request at this time.");
    }
  };

  const resolveDiffStyle = (diff) => {
    const d = String(diff).toLowerCase();
    if (d === "easy") return "bg-emerald-50 text-emerald-700 border-emerald-100";
    if (d === "medium" || d === "medium/hard") return "bg-amber-50 text-amber-700 border-amber-100";
    return "bg-rose-50 text-rose-700 border-rose-100";
  };

  return (
    <div className="w-full space-y-6 mt-4">
      {finalQuestions.map((question, index) => {
        const isLastElement = index === finalQuestions.length - 1;
        const showExplanation = revealedExplanations[question._id];
        const showSubmissions = revealedSubmissions[question._id];

        const globalStatus = submissionStatuses[question._id] || question.userStatus || (question.mcqSolved && question.mcqSolved.status);
        const isCorrect = globalStatus === "correct";
        
        // Selected answer falls back to database value if local state doesn't have it yet
        const selectedOpt = selectedAnswers[question._id] !== undefined 
          ? selectedAnswers[question._id] 
          : (isCorrect ? question.correctAnswer : question.userSelectedOption);

        const currentAcceptance = liveMetrics[question._id]?.acceptance !== undefined 
          ? liveMetrics[question._id].acceptance 
          : (question.accuracyRate !== undefined ? question.accuracyRate : (question.acceptance || 0));

        const currentSubmissions = liveMetrics[question._id]?.totalSubmissions !== undefined
          ? liveMetrics[question._id].totalSubmissions
          : (question.totalSubmissions || 0);

        // Extract historical data collection arrays
        const historyList = submissionHistory[question._id] || [];
        const questionEvaluations = evaluatedOptions[question._id] || {};

        return (
          <div
            key={question._id || index}
            ref={isLastElement ? lastQuestionRef : null}
            className={`bg-white rounded-xl border p-5 transition-all hover:border-gray-300 shadow-sm ${
              isCorrect ? "border-emerald-200 bg-emerald-50/5" : "border-gray-200"
            }`}
          >
            {/* Meta Information Tags Sub-Header Split Rows */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-3 pb-3 border-b border-gray-100 text-xs">
              
              {/* LEFT SIDE */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full font-medium bg-blue-50 text-blue-600 border border-blue-100">
                  {question.category}
                </span>

                {question.tags && question.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-600 border border-gray-200/60">
                    {tag}
                  </span>
                ))}

                <span className={`px-2.5 py-0.5 rounded-full font-semibold border capitalize ${resolveDiffStyle(question.difficulty)}`}>
                  {question.difficulty}
                </span>

                {isCorrect && (
                  <span className="px-2.5 py-0.5 rounded-full font-bold bg-emerald-600 text-white shadow-sm">
                    ✓ Solved
                  </span>
                )}
              </div>
              
              {/* RIGHT SIDE */}
              <div className="flex items-center gap-3 self-end sm:self-auto flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full font-bold bg-amber-50 text-amber-700 border border-amber-100">
                  ★ {question.points || 10} pts
                </span>

                {question.stage && (
                  <span className="px-2.5 py-0.5 rounded-full font-medium bg-purple-50 text-purple-600 border border-purple-100 uppercase tracking-wider text-[10px]">
                    Stage {question.stage}
                  </span>
                )}

                <span className="font-mono text-gray-500 bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-200/80" title={`Global Submissions: ${currentSubmissions}`}>
                  Acc: {currentAcceptance}%
                </span>

                <button
                  type="button"
                  onClick={() => handleReportQuestion(question._id)}
                  className="px-2.5 py-0.5 rounded-full font-medium bg-rose-50 text-rose-600 border border-rose-100 hover:bg-rose-100/60 transition-colors cursor-pointer flex items-center gap-1"
                >
                  <span>🚩</span> Report
                </button>
              </div>
            </div>

            {/* Question Text Body */}
            <div className="text-gray-900 font-medium text-base mb-4 whitespace-pre-wrap leading-relaxed flex items-start gap-1.5">
              <span className="font-bold text-gray-800 shrink-0">Q{index + 1}.</span>
              <span>{question.question || question.title}</span>
            </div>

            {/* Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {Array.isArray(question.options) && question.options.map((option, optIdx) => {
                const optionLetters = ["A", "B", "C", "D"];
                const isSelected = selectedOpt === optIdx;
                const specificOptionEvaluation = questionEvaluations[optIdx];
                
                let optionStyle = "border-gray-200 hover:bg-gray-50 text-gray-700";
                
                if (isSelected) {
                  if (specificOptionEvaluation === "correct" || isCorrect) {
                    optionStyle = "border-emerald-500 bg-emerald-100 text-emerald-900 font-medium";
                  } else if (specificOptionEvaluation === "incorrect") {
                    optionStyle = "border-rose-400 bg-rose-100 text-rose-900 font-medium";
                  } else {
                    optionStyle = "border-blue-500 bg-blue-50/40 text-blue-900 font-medium";
                  }
                } else {
                  if (specificOptionEvaluation === "incorrect") {
                    optionStyle = "border-rose-200 bg-rose-50/30 text-rose-800 line-through decoration-rose-300/40 opacity-75";
                  } else if (optIdx === question.correctAnswer && isCorrect) {
                    optionStyle = "border-emerald-500 bg-emerald-50 text-emerald-900 font-medium";
                  }
                }

                return (
                  <label
                    key={optIdx}
                    className={`flex items-start gap-3 p-3 rounded-lg border text-sm cursor-pointer transition-all relative group ${optionStyle}`}
                  >
                    <div className="flex items-center h-5 shrink-0">
                      <input
                        type="radio"
                        name={`options-${question._id}`}
                        checked={isSelected || (optIdx === question.correctAnswer && isCorrect)}
                        disabled={isSubmitting[question._id] || isCorrect}
                        onChange={() => handleOptionChange(question._id, optIdx)}
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
                      />
                    </div>
                    
                    <span className="font-semibold text-gray-400 shrink-0">{optionLetters[optIdx]}.</span>
                    <span className="break-words pr-8">{option}</span>

                    {((isSelected && specificOptionEvaluation === "correct") || (optIdx === question.correctAnswer && isCorrect)) && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-sm">
                        ✓
                      </span>
                    )}
                    {specificOptionEvaluation === "incorrect" && (
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-5 h-5 rounded-full bg-rose-600 text-white text-xs font-bold shadow-sm">
                        ✕
                      </span>
                    )}
                  </label>
                );
              })}
            </div>

            {/* Action Buttons Tier */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleExplanation(question._id)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 text-xs rounded-lg transition-colors cursor-pointer"
              >
                {showExplanation ? "Hide Answer & Workspace" : "View Answer & Explanation"}
              </button>

              <button
                type="button"
                onClick={() => toggleSubmissions(question._id)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2 text-xs rounded-lg transition-colors cursor-pointer"
              >
                {showSubmissions ? "Hide Submissions" : "View Submissions"}
              </button>
              
              <button
                type="button"
                disabled={isSubmitting[question._id] || isCorrect || selectedOpt === undefined}
                onClick={() => handleDatabaseSubmit(question._id)}
                className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2 text-xs rounded-lg transition-colors ml-auto cursor-pointer shadow-sm disabled:opacity-50"
              >
                {isSubmitting[question._id] ? "Processing..." : isCorrect ? "Passed" : "Submit DB Check"}
              </button>
            </div>

            {/* Expandable Workspace / Answer Sheet Box */}
            {showExplanation && (
              <div className="mt-4 p-4 rounded-xl bg-emerald-50/40 border border-emerald-100 text-sm animate-fadeIn">
                <div className="font-bold text-emerald-800 mb-1.5 flex items-center gap-1.5">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 text-white text-xs font-mono font-bold">
                    ✓
                  </span>
                  Correct Answer: Option {["A", "B", "C", "D"][question.correctAnswer]}
                </div>
                {question.explanation ? (
                  <div className="text-gray-700 leading-relaxed pl-6 whitespace-pre-wrap border-l-2 border-emerald-200 mt-2">
                    {question.explanation}
                  </div>
                ) : (
                  <div className="text-gray-400 italic pl-6 mt-1">No community explanation available for this task.</div>
                )}
              </div>
            )}

            {/* Expandable Submissions Log Panel Box */}
            {showSubmissions && (
              <div className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-200 text-sm animate-fadeIn">
                <div className="font-bold text-gray-800 mb-2 flex items-center gap-1.5">
                  <span>📊</span> Your Unique Attempt Log Tracker
                </div>
                
                {historyList.length === 0 && !isCorrect && (
                  <div className="text-gray-400 italic pl-2">No incorrect attempts registered yet.</div>
                )}

                <div className="space-y-1.5 pl-2">
                  {/* Map through all past incorrect attempts safely parsing format shapes */}
                  {historyList.map((attempt, attemptNum) => {
                    const isObject = attempt && typeof attempt === "object";
                    const optIdx = isObject ? attempt.option : attempt;
                    const attemptTimestamp = isObject ? attempt.submittedAt : null;

                    return (
                      <div key={attemptNum} className="text-gray-600 font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-1 border-b border-gray-100/40 last:border-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] bg-rose-50 text-rose-600 border border-rose-200 px-1.5 py-0.5 rounded font-mono">
                            Attempt {attemptNum + 1}
                          </span>
                          <span>Option {["A", "B", "C", "D"][optIdx]}</span>
                          <span className="text-rose-500 text-xs">✕ Incorrect</span>
                        </div>

                        {attemptTimestamp && (
                          <span className="text-[11px] text-gray-400 font-mono">
                            {new Date(attemptTimestamp).toLocaleString(undefined, {
                              dateStyle: 'medium',
                              timeStyle: 'short'
                            })}
                          </span>
                        )}
                      </div>
                    );
                  })}

                  {/* Highlights final successful clearing milestone block in vibrant green */}
                  {isCorrect && (
                    <div className="text-emerald-700 font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-gray-200/60 mt-2 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-mono shadow-sm">
                          Attempt {historyList.length + 1}
                        </span>
                        <span>Option {["A", "B", "C", "D"][selectedOpt !== undefined ? selectedOpt : question.correctAnswer]}</span>
                        <span className="text-emerald-600 text-xs font-semibold">✓ Correct / Passed</span>
                      </div>
                      
                      <span className="text-[11px] text-gray-400 font-mono font-normal">
                        Submitted: {question.updatedAt ? new Date(question.updatedAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        }) : new Date().toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short'
                        })}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        );
      })}

      {/* Loading Skeleton States */}
      {loading && (
        <div className="w-full p-5 space-y-4 border rounded-xl bg-white animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-4 bg-gray-200 rounded w-3/4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="h-10 bg-gray-100 rounded" />
            <div className="h-10 bg-gray-100 rounded" />
          </div>
        </div>
      )}

      {/* Empty Result Condition Block */}
      {!loading && finalQuestions.length === 0 && (
        <div className="w-full py-16 px-4 text-center bg-white rounded-xl border border-dashed border-gray-300">
          <p className="text-gray-400 font-medium text-base">No questions matching your current configuration are available.</p>
          <p className="text-gray-400 text-xs mt-1">Adjust your Category panels or sub-topic tags pool.</p>
        </div>
      )}
    </div>
  );
}

export default QuestionTable;