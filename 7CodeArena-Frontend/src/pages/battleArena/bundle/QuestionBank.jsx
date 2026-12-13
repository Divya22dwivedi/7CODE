import React from "react";

import {
  Search,
  CheckCircle2,
  Circle,
} from "lucide-react";

export default function QuestionBank({
  filteredQuestions,
  questionLoading,
  searchTerm,
  setSearchTerm,
  questionTypeFilter,
  setQuestionTypeFilter,
  stageFilter,
  setStageFilter,
  isQuestionSelected,
  toggleQuestion,
}) {
  return (
    <div className="bg-slate-900/70 backdrop-blur-md border border-white/10 rounded-2xl p-6">
      {/* HEADER */}

      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Search
              size={20}
              className="text-purple-400"
            />

            Question Bank
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            Select 4–6 questions for this
            bundle
          </p>
        </div>

        <div className="text-sm text-gray-400">
          Showing{" "}
          <span className="text-white font-bold">
            {filteredQuestions.length}
          </span>
        </div>
      </div>

      {/* FILTER BAR */}

      <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_130px] gap-3 mb-5">
        {/* SEARCH */}

        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-3 text-gray-500"
          />

          <input
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(
                e.target.value
              )
            }
            placeholder="Search title, tag, category..."
            className="w-full bg-slate-800 border border-white/10 rounded-lg pl-10 pr-3 py-2.5 outline-none focus:border-purple-500"
          />
        </div>

        {/* TYPE */}

        <select
          value={questionTypeFilter}
          onChange={(e) =>
            setQuestionTypeFilter(
              e.target.value
            )
          }
          className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2.5 outline-none"
        >
          <option value="all">
            All Types
          </option>

          <option value="MCQ">
            MCQ
          </option>

          <option value="DSA">
            DSA
          </option>
        </select>

        {/* STAGE */}

        <select
          value={stageFilter}
          onChange={(e) =>
            setStageFilter(
              e.target.value
            )
          }
          className="bg-slate-800 border border-white/10 rounded-lg px-3 py-2.5 outline-none"
        >
          <option value="all">
            All Stages
          </option>

          {Array.from(
            { length: 25 },
            (_, index) =>
              index + 1
          ).map((stage) => (
            <option
              key={stage}
              value={stage}
            >
              Stage {stage}
            </option>
          ))}
        </select>
      </div>

      {/* QUESTION LIST */}

      {questionLoading ? (
        <div className="py-20 text-center text-gray-400">
          Loading question bank...
        </div>
      ) : filteredQuestions.length ===
        0 ? (
        <div className="py-20 text-center">
          <Search
            size={40}
            className="mx-auto text-gray-600 mb-3"
          />

          <p className="text-gray-400">
            No questions found.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 max-h-[850px] overflow-y-auto pr-1">
          {filteredQuestions.map(
            (question) => {
              const selected =
                isQuestionSelected(
                  question.questionType,
                  question.questionId
                );

              const title =
                question.title ||
                question.question ||
                "Untitled Question";

              return (
                <button
                  type="button"
                  key={`${question.questionType}-${question.questionId}`}
                  onClick={() =>
                    toggleQuestion(
                      question
                    )
                  }
                  className={`text-left rounded-xl p-4 border transition ${
                    selected
                      ? "border-purple-500 bg-purple-500/10"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <div className="flex gap-3">
                    {/* SELECT ICON */}

                    <div className="pt-0.5">
                      {selected ? (
                        <CheckCircle2
                          size={20}
                          className="text-purple-400"
                        />
                      ) : (
                        <Circle
                          size={20}
                          className="text-gray-600"
                        />
                      )}
                    </div>

                    {/* DETAILS */}

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span
                          className={`text-[10px] font-bold px-2 py-1 rounded ${
                            question.questionType ===
                            "MCQ"
                              ? "bg-blue-500/20 text-blue-300"
                              : "bg-orange-500/20 text-orange-300"
                          }`}
                        >
                          {
                            question.questionType
                          }
                        </span>

                        {question.category && (
                          <span className="text-[10px] bg-white/10 px-2 py-1 rounded text-gray-300">
                            {
                              question.category
                            }
                          </span>
                        )}

                        {question.difficulty && (
                          <span className="text-[10px] bg-yellow-500/10 text-yellow-300 px-2 py-1 rounded">
                            {
                              question.difficulty
                            }
                          </span>
                        )}
                      </div>

                      <h3 className="font-semibold text-sm line-clamp-2">
                        {title}
                      </h3>

                      <div className="flex flex-wrap gap-2 mt-3">
                        <span className="text-xs text-gray-500">
                          Stage{" "}
                          {question.stage ??
                            "-"}
                        </span>

                        <span className="text-xs text-yellow-400">
                          {question.points ??
                            0}{" "}
                          pts
                        </span>

                        {Array.isArray(
                          question.tags
                        ) &&
                          question.tags
                            .slice(0, 2)
                            .map(
                              (tag) => (
                                <span
                                  key={tag}
                                  className="text-[10px] text-gray-500 bg-black/20 px-2 py-1 rounded"
                                >
                                  #{tag}
                                </span>
                              )
                            )}
                      </div>
                    </div>
                  </div>
                </button>
              );
            }
          )}
        </div>
      )}
    </div>
  );
}