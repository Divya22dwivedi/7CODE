import React from "react";

import {
  Trash2,
  Edit3,
  Eye,
  EyeOff,
} from "lucide-react";

export default function BundleCard({
  bundle,
  onEdit,
  onDelete,
}) {
  const bundleQuestions =
    bundle.questions || [];

  const mcqCount =
    bundleQuestions.filter(
      (q) =>
        q.questionType === "MCQ"
    ).length;

  const dsaCount =
    bundleQuestions.filter(
      (q) =>
        q.questionType === "DSA"
    ).length;

  return (
    <div
      className={`rounded-2xl overflow-hidden border ${
        bundle.isActive !== false
          ? "border-white/10 bg-white/5"
          : "border-red-900/30 bg-red-950/10 opacity-70"
      }`}
    >
      {/* CARD HEADER */}

      <div className="p-5 bg-gradient-to-r from-purple-600/20 to-blue-600/10">
        <div className="flex justify-between items-start">
          <div>
            <div className="text-xs text-purple-300 uppercase font-bold tracking-wider">
              Bundle #
              {bundle.bundleNumber}
            </div>

            <h3 className="text-lg font-bold mt-1">
              {bundle.name}
            </h3>
          </div>

          {bundle.isActive !== false ? (
            <span className="flex items-center gap-1 text-[10px] bg-green-500/20 text-green-300 px-2 py-1 rounded">
              <Eye size={11} />
              ACTIVE
            </span>
          ) : (
            <span className="flex items-center gap-1 text-[10px] bg-red-500/20 text-red-300 px-2 py-1 rounded">
              <EyeOff size={11} />
              HIDDEN
            </span>
          )}
        </div>
      </div>

      {/* CARD DETAILS */}

      <div className="p-5">
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500">
              Stage
            </div>

            <div className="font-bold text-purple-300">
              {bundle.stage}
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500">
              Questions
            </div>

            <div className="font-bold">
              {bundleQuestions.length}
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-3 text-center">
            <div className="text-xs text-gray-500">
              Points
            </div>

            <div className="font-bold text-yellow-300">
              {bundle.totalPoints ??
                0}
            </div>
          </div>
        </div>

        {/* MIX */}

        <div className="flex gap-2 mb-4">
          <div className="flex-1 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 text-center">
            <div className="text-xs text-blue-300">
              MCQ
            </div>

            <div className="text-xl font-black text-blue-400">
              {mcqCount}
            </div>
          </div>

          <div className="flex-1 bg-orange-500/10 border border-orange-500/20 rounded-lg p-3 text-center">
            <div className="text-xs text-orange-300">
              DSA
            </div>

            <div className="text-xl font-black text-orange-400">
              {dsaCount}
            </div>
          </div>
        </div>

        {/* LOCK */}

        <div className="text-xs text-gray-400 mb-4">
          Unlock Level:{" "}
          <span className="text-white font-semibold">
            {bundle.unlockLevel ??
              1}
          </span>

          {" • "}

          {bundle.isLocked ? (
            <span className="text-red-400">
              Locked
            </span>
          ) : (
            <span className="text-green-400">
              Unlocked
            </span>
          )}
        </div>

        {/* ACTIONS */}

        <div className="flex gap-2">
          <button
            onClick={() =>
              onEdit(bundle)
            }
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 rounded-lg py-2.5 font-semibold"
          >
            <Edit3 size={16} />
            Edit
          </button>

          <button
            onClick={() =>
              onDelete(bundle._id)
            }
            className="px-4 bg-red-600 hover:bg-red-500 rounded-lg"
          >
            <Trash2 size={17} />
          </button>
        </div>
      </div>
    </div>
  );
}