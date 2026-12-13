import React from "react";

import {
  PlusCircle,
  Trash2,
  Save,
  X,
} from "lucide-react";

export default function BundleForm({
  editingId,
  formData,
  setFormData,
  saving,
  calculatedPoints,
  resetForm,
  handleSubmit,
  removeQuestion,
  moveQuestion,
  getQuestionDetails,
}) {
  return (
    <div className="bg-slate-900/70 backdrop-blur-md border border-white/10 rounded-2xl p-6 h-fit">
      {/* HEADER */}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold">
            {editingId
              ? "Edit Bundle"
              : "Create Bundle"}
          </h2>

          <p className="text-xs text-gray-400 mt-1">
            4–6 questions per bundle
          </p>
        </div>

        {editingId && (
          <button
            onClick={resetForm}
            className="p-2 bg-white/10 rounded-lg hover:bg-white/20"
          >
            <X size={18} />
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        {/* BUNDLE NAME */}

        <div>
          <label className="block text-sm font-semibold mb-2">
            Bundle Name
          </label>

          <input
            value={formData.name}
            onChange={(e) =>
              setFormData({
                ...formData,
                name: e.target.value,
              })
            }
            placeholder="e.g. Stage 1 Bundle 1"
            className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-3 outline-none focus:border-purple-500"
            required
          />
        </div>

        {/* NUMBER + STAGE */}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Bundle #
            </label>

            <input
              type="number"
              min="1"
              value={
                formData.bundleNumber
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  bundleNumber:
                    e.target.value,
                })
              }
              className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-3 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Stage
            </label>

            <input
              type="number"
              min="1"
              max="25"
              value={formData.stage}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  stage:
                    e.target.value,
                })
              }
              className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-3 outline-none focus:border-purple-500"
            />
          </div>
        </div>

        {/* UNLOCK LEVEL */}

        <div>
          <label className="block text-sm font-semibold mb-2">
            Unlock Level
          </label>

          <input
            type="number"
            min="1"
            value={
              formData.unlockLevel
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                unlockLevel:
                  e.target.value,
              })
            }
            className="w-full bg-slate-800 border border-white/10 rounded-lg px-3 py-3 outline-none focus:border-purple-500"
          />
        </div>

        {/* STATUS */}

        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={
                formData.isActive
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isActive:
                    e.target.checked,
                })
              }
            />

            <span>
              Bundle is Active
            </span>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={
                formData.isLocked
              }
              onChange={(e) =>
                setFormData({
                  ...formData,
                  isLocked:
                    e.target.checked,
                })
              }
            />

            <span>
              Bundle is Locked
            </span>
          </label>
        </div>

        {/* SELECTED QUESTION COUNT */}

        <div className="rounded-xl bg-purple-500/10 border border-purple-500/20 p-4">
          <div className="flex justify-between">
            <span className="text-gray-300">
              Questions
            </span>

            <span
              className={`font-bold ${
                formData.questions.length >=
                  4 &&
                formData.questions.length <=
                  6
                  ? "text-green-400"
                  : "text-red-400"
              }`}
            >
              {formData.questions.length}{" "}
              / 6
            </span>
          </div>

          <div className="flex justify-between mt-2 text-sm">
            <span className="text-blue-400">
              MCQ:{" "}
              {
                formData.questions.filter(
                  (q) =>
                    q.questionType ===
                    "MCQ"
                ).length
              }
            </span>

            <span className="text-orange-400">
              DSA:{" "}
              {
                formData.questions.filter(
                  (q) =>
                    q.questionType ===
                    "DSA"
                ).length
              }
            </span>

            <span className="text-yellow-400">
              Points:{" "}
              {calculatedPoints}
            </span>
          </div>
        </div>

        {/* SELECTED QUESTIONS */}

        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="text-sm font-semibold">
              Selected Questions
            </label>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
            {formData.questions.length ===
            0 ? (
              <div className="text-center text-gray-500 border border-dashed border-white/10 rounded-lg py-8">
                No questions selected
              </div>
            ) : (
              formData.questions.map(
                (item, index) => {
                  const question =
                    getQuestionDetails(
                      item
                    );

                  return (
                    <div
                      key={`${item.questionType}-${item.question}-${index}`}
                      className="bg-white/5 border border-white/10 rounded-lg p-3"
                    >
                      <div className="flex gap-3">
                        {/* MOVE */}

                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            disabled={
                              index === 0
                            }
                            onClick={() =>
                              moveQuestion(
                                index,
                                "up"
                              )
                            }
                            className="text-xs text-gray-400 hover:text-white disabled:opacity-20"
                          >
                            ▲
                          </button>

                          <span className="text-xs text-gray-500 text-center">
                            {index + 1}
                          </span>

                          <button
                            type="button"
                            disabled={
                              index ===
                              formData
                                .questions
                                .length -
                                1
                            }
                            onClick={() =>
                              moveQuestion(
                                index,
                                "down"
                              )
                            }
                            className="text-xs text-gray-400 hover:text-white disabled:opacity-20"
                          >
                            ▼
                          </button>
                        </div>

                        {/* DETAILS */}

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                item.questionType ===
                                "MCQ"
                                  ? "bg-blue-500/20 text-blue-300"
                                  : "bg-orange-500/20 text-orange-300"
                              }`}
                            >
                              {
                                item.questionType
                              }
                            </span>

                            <span className="text-xs text-gray-500">
                              {question?.points ||
                                0}{" "}
                              pts
                            </span>
                          </div>

                          <p className="text-sm font-medium line-clamp-2">
                            {question?.title ||
                              question?.question ||
                              "Question"}
                          </p>
                        </div>

                        {/* REMOVE */}

                        <button
                          type="button"
                          onClick={() =>
                            removeQuestion(
                              index
                            )
                          }
                          className="text-red-400 hover:text-red-300"
                        >
                          <Trash2
                            size={16}
                          />
                        </button>
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>
        </div>

        {/* SUBMIT */}

        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            disabled={
              saving ||
              formData.questions
                .length < 4 ||
              formData.questions
                .length > 6
            }
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold transition ${
              editingId
                ? "bg-blue-600 hover:bg-blue-500"
                : "bg-green-600 hover:bg-green-500"
            } disabled:opacity-40 disabled:cursor-not-allowed`}
          >
            {editingId ? (
              <Save size={18} />
            ) : (
              <PlusCircle size={18} />
            )}

            {saving
              ? "Saving..."
              : editingId
              ? "Update Bundle"
              : "Create Bundle"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-3 rounded-lg bg-white/10 hover:bg-white/20"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}