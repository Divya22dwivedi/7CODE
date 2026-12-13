import { useNavigate } from "react-router";
import {
  ThumbsUp,
  ThumbsDown,
  Share2,
  Flag,
  X,
} from "lucide-react";
import SubmissionHistory from "../SubmissionHistory";


export default function ProblemDescription({
  problem,
  problemId,
  activeLeftTab,
  setActiveLeftTab,
  buttonNavStyle,
  buttonNavText,
  handleLike,
  handleDislike,
  showReport,
  setShowReport,
  selectedIssues,
  toggleIssue,
  feedback,
  setFeedback,
  handleSubmitReport,
}) {
  const navigate = useNavigate();

  if (!problem) return null;

  const shareUrl = window.location.href;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    alert("Link copied!");
  };

  const formatNumber = (num) => {
      if (!num) return 0;
  
      if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
      if (num >= 1000) return (num / 1000).toFixed(1) + "K";
  
      return num;
    };

  return (
    <div className="flex flex-col border-r border-base-300 h-full min-h-0">
      {/* TABS */}
      <div className="tabs tabs-bordered bg-base-200 px-4">
              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "problems" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("problems")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "problems" ? "scale-110" : ""
                  }`}
                >
                  Problem
                </span>
              </button>

              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "theory" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("theory")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "theory" ? "scale-110" : ""
                  }`}
                >
                  Theory
                </span>
              </button>

              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "visualizer" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("visualizer")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "visualizer" ? "scale-110" : ""
                  }`}
                >
                  Visualizer
                </span>
              </button>

              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "submissions" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("submissions")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "submissions" ? "scale-110" : ""
                  }`}
                >
                  Submissions
                </span>
              </button>

              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "solutions" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("solutions")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "solutions" ? "scale-110" : ""
                  }`}
                >
                  Solutions
                </span>
              </button>

              <button
                className={`tab ${buttonNavStyle} ${activeLeftTab === "miscellaneous" ? "tab-active after:w-full" : ""}`}
                onClick={() => setActiveLeftTab("miscellaneous")}
              >
                <span
                  className={`${buttonNavText} ${
                    activeLeftTab === "miscellaneous" ? "scale-110" : ""
                  }`}
                >
                  Miscellaneous
                </span>
              </button>
            </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto p-6">
              {problem && (
                <>
                  {activeLeftTab === "problems" && (
                    <div>
                      {/* TITLE */}
                      <div className="mb-4 flex items-center justify-between">
                        {/* LEFT: TITLE */}
                        <h1 className="text-2xl font-bold">
                          # {problem.title}
                        </h1>

                        {/* 🔹 CENTER: WHY BOX */}
                        <div className="relative group flex items-center justify-center">
                          {/* WHY BUTTON */}
                          <div className="px-3 py-1 text-sm font-semibold bg-purple-100 text-purple-600 rounded-full cursor-pointer hover:scale-105 transition">
                            Why?
                          </div>

                          {/* HOVER BOX */}
                          <div
                            className="absolute top-10 w-72 bg-white border shadow-xl rounded-xl p-3 text-sm 
                  opacity-0 invisible group-hover:opacity-100 group-hover:visible 
                  transition-all duration-200 z-50"
                          >
                            <p className="font-semibold mb-1">
                              Why you should solve this problem?
                            </p>

                            <p className="text-gray-600 leading-relaxed">
                              {problem?.why?.description ||
                                "Solve this problem to improve your problem-solving skills and logical thinking."}
                            </p>
                          </div>
                        </div>

                        {/* RIGHT: ACTIONS */}
                        <div className="flex items-center gap-4">
                          {/* 👍 LIKE */}
                          <div
                            onClick={handleLike}
                            className="flex items-center gap-1 cursor-pointer hover:scale-105 transition"
                          >
                            <ThumbsUp
                              className={problem.isLiked ? "text-blue-500" : ""}
                              size={18}
                            />
                            <span>{problem.likes || 0}</span>
                          </div>

                          {/* 👎 DISLIKE */}
                          <div
                            onClick={handleDislike}
                            className="cursor-pointer hover:scale-105 transition"
                          >
                            <ThumbsDown
                              className={
                                problem.isDisliked ? "text-red-500" : ""
                              }
                              size={18}
                            />
                          </div>

                          {/* 🔗 SHARE */}
                          <div className="relative group">
                            <Share2
                              size={18}
                              className="cursor-pointer hover:scale-105 transition"
                            />

                            {/* DROPDOWN */}
                            <div
                              className="absolute -right-17 mt-2 w-44 bg-white shadow-lg rounded-xl p-2 border z-50 
                    opacity-0 invisible group-hover:opacity-100 group-hover:visible 
                    transition-all duration-200"
                            >
                              <div className="grid grid-cols-4 gap-2">
                                {/* WhatsApp */}
                                <a
                                  href={`https://wa.me/?text=${shareUrl}`}
                                  target="_blank"
                                  className="p-2 hover:bg-gray-100 rounded-lg flex items-center justify-center"
                                  title="WhatsApp"
                                >
                                  <img
                                    src="/whatsapp.svg"
                                    className="w-5 h-5"
                                  />
                                </a>

                                {/* LinkedIn */}
                                <a
                                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`}
                                  target="_blank"
                                  className="p-2 hover:bg-gray-100 rounded-lg flex items-center justify-center"
                                  title="LinkedIn"
                                >
                                  <img
                                    src="/linkedin.svg"
                                    className="w-5 h-5"
                                  />
                                </a>

                                {/* Twitter */}
                                <a
                                  href={`https://twitter.com/intent/tweet?url=${shareUrl}`}
                                  target="_blank"
                                  className="p-2 hover:bg-gray-100 rounded-lg flex items-center justify-center"
                                  title="Twitter"
                                >
                                  <img src="/twitter.svg" className="w-5 h-5" />
                                </a>

                                {/* Facebook */}
                                <a
                                  href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                                  target="_blank"
                                  className="p-2 hover:bg-gray-100 rounded-lg flex items-center justify-center"
                                  title="Facebook"
                                >
                                  <img
                                    src="/facebook.svg"
                                    className="w-5 h-5"
                                  />
                                </a>
                              </div>
                            </div>
                          </div>

                          {/* 🚨 REPORT */}
                          <button
                            onClick={() => setShowReport(true)}
                            className="p-2 hover:bg-red-100 text-red-500 rounded-lg flex items-center justify-center transition cursor-pointer"
                            title="Report"
                          >
                            <Flag size={18} />
                          </button>
                        </div>
                      </div>

                      {/* 🚨 REPORT MODAL */}

                      {showReport && (
                        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 pt-20">
                          <div className="flex items-start justify-center w-full h-full overflow-y-auto">
                            {/* CARD */}
                            <div className="relative w-[440px] rounded-2xl p-[1px] bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 shadow-2xl mt-6">
                              {/* INNER CARD */}
                              <div className="bg-white rounded-2xl p-4 max-h-[75vh] overflow-y-auto">
                                {/* HEADER */}
                                <div className="flex items-center justify-between mb-4">
                                  <h2 className="text-lg font-semibold">
                                    Send Report | Give Feedback
                                  </h2>

                                  <button
                                    onClick={() => setShowReport(false)}
                                    className="p-1 rounded-full hover:bg-gray-200 cursor-pointer"
                                  >
                                    <X size={22} />
                                  </button>
                                </div>

                                {/* PROBLEM */}
                                <div className="mb-4">
                                  <p className="text-sm font-semibold">
                                    Problem:{" "}
                                    <span className="font-medium">
                                      {problem.title}
                                    </span>
                                  </p>
                                </div>

                                {/* ISSUES */}
                                <div className="mb-4">
                                  <p className="text-sm font-medium mb-2">
                                    Issues Encountered:
                                  </p>

                                  <div className="flex flex-col gap-2 text-sm">
                                    {issuesList.map((issue, idx) => (
                                      <label
                                        key={idx}
                                        className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
                                      >
                                        <input
                                          type="checkbox"
                                          checked={selectedIssues.includes(
                                            issue,
                                          )}
                                          onChange={() => toggleIssue(issue)}
                                          className="checkbox checkbox-sm cursor-pointer"
                                        />
                                        {issue}
                                      </label>
                                    ))}
                                  </div>
                                </div>

                                {/* ADDITIONAL FEEDBACK */}
                                <div className="mb-4">
                                  <p className="text-sm font-medium mb-2">
                                    Additional Feedback:
                                  </p>

                                  <textarea
                                    value={feedback}
                                    onChange={(e) =>
                                      setFeedback(e.target.value)
                                    }
                                    className="w-full border rounded-lg p-2 text-sm resize-none max-h-40 focus:outline-none focus:ring-2 focus:ring-purple-400"
                                    rows={3}
                                    placeholder="Write your feedback..."
                                  />
                                </div>

                                {/* GITHUB */}
                                <p className="text-xs text-gray-500 mb-4">
                                  You may also{" "}
                                  <a
                                    href="https://github.com/"
                                    target="_blank"
                                    className="text-blue-500 hover:underline cursor-pointer"
                                  >
                                    submit via GitHub
                                  </a>{" "}
                                  to get feedback in real time.
                                </p>

                                {/* ACTIONS */}
                                <div className="flex justify-end gap-2">
                                  <button
                                    onClick={() => setShowReport(false)}
                                    className="px-4 py-2 bg-gray-200 rounded-lg text-sm hover:bg-gray-300 cursor-pointer"
                                  >
                                    Cancel
                                  </button>

                                  <button
                                    disabled={
                                      selectedIssues.length === 0 && !feedback
                                    }
                                    onClick={handleSubmitReport}
                                    className={`px-4 py-2 text-white rounded-lg text-sm cursor-pointer
                bg-gradient-to-r from-blue-500 to-pink-500
                hover:opacity-90 transition
                ${
                  selectedIssues.length === 0 && !feedback
                    ? "opacity-50 cursor-not-allowed"
                    : ""
                }`}
                                  >
                                    Submit
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* METADATA ROW */}
                      <div className="flex flex-wrap gap-3 text-sm text-gray-600 mb-4">
                        <span>
                          <strong>Difficulty:</strong>{" "}
                          {problem.difficulty || "N/A"}
                        </span>

                        <span>
                          <strong>Tag:</strong> {problem.tags || "N/A"}
                        </span>

                        <span className="relative group inline-block">
                          <strong>Company:</strong>{" "}
                          <span className="text-xs bg-gray-100 px-2 py-1 rounded ml-1">
                            {problem.companies?.[0] || "N/A"}

                            {problem.companies?.length > 1 && (
                              <span className="text-gray-500 ml-1">
                                +{problem.companies.length - 1}
                              </span>
                            )}
                          </span>
                          {/* Hover dropdown */}
                          {problem.companies?.length > 1 && (
                            <div className="absolute left-15 mt-1 hidden group-hover:block z-50">
                              <div className="bg-white shadow-lg border rounded-md p-2 min-w-[120px]">
                                {problem.companies.map((company, idx) => (
                                  <div
                                    key={idx}
                                    className="text-xs px-2 py-1 hover:bg-gray-100 text-center rounded"
                                  >
                                    {company}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </span>

                        <span>
                          <strong>Acceptance:</strong>{" "}
                          {problem.acceptance?.toFixed(2) || 0}%
                        </span>

                        <span>
                          <strong>Submissions:</strong>{" "}
                          {formatNumber(problem.submissions)}
                        </span>

                        <span>
                          <strong>Points:</strong>{" "}
                          {problem.points != null
                            ? `+${problem.points}`
                            : "N/A"}
                        </span>
                      </div>

                      {/* 🔥 SEPARATION LINE */}
                      <hr className="border-base-300 mb-4" />

                      {/* DESCRIPTION BODY */}
                      <div className="prose max-w-none">
                        <div className="whitespace-pre-wrap text-m leading-relaxed">
                          <strong className="text-base">Your task:- </strong>
                          {problem.description}
                        </div>
                      </div>

                      <div className="mt-8">
                        <h3 className="text-lg font-semibold">Examples:</h3>
                        <div className="space-y-2">
                          {problem.visibleTestCases?.map((example, index) => (
                            <div
                              key={index}
                              className="bg-base-200 p-4 rounded-lg"
                            >
                              <h4 className="font-semibold mb-2">
                                Example {index + 1}:
                              </h4>
                              <div className="space-y-1 text-sm font-mono">
                                <div>
                                  <strong>Input:</strong> {example.input}
                                </div>
                                <div>
                                  <strong>Output:</strong> {example.output}
                                </div>
                                <div>
                                  <strong>Explanation:</strong>{" "}
                                  {example.explanation}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 🔥 CONSTRAINTS + COMPLEXITY */}
                      <div className="mt-1 ">
                        {/* Constraints */}
                        <div className="bg-base-200 rounded-lg mt-2 p-4">
  <h3 className="text-lg font-semibold mb-3">
    Constraints:
  </h3>

  <ul className="list-disc list-inside space-y-2 text-sm font-mono">
    {(problem.constraints || "N/A")
      .split("\n")
      .filter(Boolean)
      .map((constraint, index) => (
        <li key={index}>
          {constraint}
        </li>
      ))}
  </ul>
</div>

                        {/* Time & Space Complexity */}
                        <div className="bg-base-200 rounded-lg mt-3 mb-8">
                          <h3 className="text-lg font-semibold font-mono mt-1">
                            Expected Time Complexity:{" "}
                            {problem.timeComplexity || "N/A"}
                          </h3>
                          <h3 className="text-lg font-semibold font-mono mt-1 mb-4">
                            Expected Space Complexity:{" "}
                            {problem.spaceComplexity || "N/A"}
                          </h3>
                        </div>

                        <div className="relative text-center text-sm text-gray-700 border-t border-gray-200 mt-2 py-3">
                          Copyright © {new Date().getFullYear()} by 7CodeArena
                          Private Limited | All Rights Reserved.
                        </div>
                      </div>
                    </div>
                  )}

                  {activeLeftTab === "theory" && (
                    <div className="prose max-w-none">
                      <h2 className="text-xl font-bold mb-4">Theory</h2>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed"></div>
                    </div>
                  )}

                  {/* Tab Content: Visualizer, Solutions, Submissions */}
                  {activeLeftTab === "visualizer" && (
                    <div className="prose max-w-none">
                      <h2 className="text-xl font-bold mb-4">Visualizer</h2>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed"></div>
                    </div>
                  )}

                  {activeLeftTab === "submissions" && (
                    <div>
                      
                      <div className="text-gray-500">
                        <SubmissionHistory problemId={problemId} />
                      </div>
                    </div>
                  )}

                  {activeLeftTab === "solutions" && (
  <div>

    <div className="space-y-4">
      {problem.referenceSolution?.length > 0 ? (
        problem.referenceSolution.map((solution, index) => (
          <div
            key={index}
            className="collapse collapse-arrow border border-base-300 bg-base-100 rounded-box"
          >
            <input type="checkbox" />

            <div className="collapse-title font-semibold">
              {problem?.title} - {solution?.language}
            </div>

            <div className="collapse-content">
  <div className="flex items-start gap-2">
    <span className="mt-2 text-lg">•</span>

    <pre className="bg-base-300 p-4 rounded text-sm overflow-x-auto font-mono flex-1">
      <code>{solution?.completeCode}</code>
    </pre>
  </div>
</div>
          </div>
        ))
      ) : (
        <p className="text-gray-500">
          Solutions will be available after you solve the problem.
        </p>
      )}
    </div>
  </div>
)}

                  {activeLeftTab === "miscellaneous" && (
                    <div className="prose max-w-none">
                      

                      {/* 🎯 INTERVIEW RELEVANCE */}
                      {problem?.interviewRelevance && (
  <div className="mb-6">
    <p className="text-sm font-semibold text-gray-700 mb-2">
        🎯 Interview Relevance
      </p>
    <div className="collapse collapse-arrow border border-base-300 bg-base-100 rounded-box">
      <input type="checkbox" />

      <div className="collapse-title text-sm font-semibold text-gray-700">
        Why Company will ask this problem?
      </div>

      <div className="collapse-content">
  <ul className="list-disc list-inside">
    <li className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
      {problem.interviewRelevance}
    </li>
  </ul>
</div>
    </div>
  </div>
)}

                      {/* 💡 HINTS */}
                      {Array.isArray(problem?.hints) &&
  problem.hints.length > 0 && (
    <div className="mb-6">
      <p className="text-sm font-semibold text-gray-700 mb-2">
        💡 Hints
      </p>

      <div className="flex flex-col gap-3">
        {problem.hints
          .map((hint) => String(hint))
          .filter(Boolean)
          .map((hintText, index) => (
            <div
              key={`hint-${index}`}
              className="collapse collapse-arrow border border-base-300 bg-base-100 rounded-box"
            >
              <input type="checkbox" />

              <div className="collapse-title text-sm font-semibold">
                Hint {index + 1}
              </div>

              <div className="collapse-content">
  <ul className="list-disc list-inside">
    <li className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
      {hintText}
    </li>
  </ul>
</div>
            </div>
          ))}
      </div>
    </div>
  )}

                      {/* 🔗 SIMILAR PROBLEMS */}
                      {Array.isArray(problem?.similarProblems) &&
                        problem.similarProblems.length > 0 && (
                          <div className="mb-6">
                            <p className="text-sm font-semibold text-gray-700 mb-2">
                              🔗 Similar Problems
                            </p>

                            <ul className="flex flex-col gap-2 list-disc list-inside text-black">
  {problem.similarProblems
    .map((p) => {
      if (!p) return null;

      return {
        id: typeof p === "string" ? p : p?._id,
        title:
          typeof p === "object" ? p?.title : null,
      };
    })
    .filter((p) => p?.id)
    .map((p, index) => (
      <li
        key={`${p.id}-${index}`}
        className="text-sm"
      >
        <span
          className="text-blue-600 hover:underline cursor-pointer transition"
          onClick={() =>
            navigate(`/problem/${p.id || p._id}`)
          }
        >
          {p.title || p.id || p._id}
        </span>
      </li>
    ))}
</ul>
                          </div>
                        )}
                    </div>
                  )}
                </>
              )}
            </div>
    </div>
  );
}