/* Reason: Isolates tabular data mapping, status indicators, item routing, company tooltips, and scrolling intersection hooks. */
import { NavLink } from "react-router";

export default function ProblemTable({ finalProblems, lastProblemRef, getDifficultyColor, loading }) {
  return (
    <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-center">
              <thead className="bg-gray-50 text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">#</th>

                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Tags</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Companies</th>

                  <th className="px-4 py-3">Acceptance</th>
                </tr>
              </thead>

              <tbody>
                {finalProblems.map((problem, index) => {
                  const isLast = index === finalProblems.length - 1;

                  return (
                    <tr
                      key={problem._id}
                      ref={isLast ? lastProblemRef : null}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-3 font-medium">{index + 1}.</td>
                      {/* STATUS */}
                      <td className="px-4 py-3">
                        {problem.userStatus ? "✅" : "○"}
                      </td>

                      {/* TAGS */}
                      <td className="px-4 py-3">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {problem.tags}
                        </span>
                      </td>

                      {/* TITLE */}
                      <td className="px-4 py-3">
                        <NavLink to={`/problem/${problem._id}`}>
                          {problem.title}
                        </NavLink>
                      </td>

                      {/* DIFFICULTY */}
                      <td
                        className={`px-4 py-3 ${getDifficultyColor(problem.difficulty)}`}
                      >
                        {problem.difficulty}
                      </td>

                      {/* ✅ STAGE */}
                      <td className="px-4 py-3">
                        <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                          {problem.stage ? `Stage ${problem.stage}` : "—"}
                        </span>
                      </td>

                      {/* COMPANIES */}
                      <td className="px-4 py-3 relative group">
                        {/* Main visible chip */}
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {problem.companies?.[0] || "N/A"}

                          {problem.companies?.length > 1 && (
                            <span className="ml-1 text-gray-500">
                              +{problem.companies.length - 1}
                            </span>
                          )}
                        </span>

                        {/* Hover dropdown */}
                        {problem.companies?.length > 1 && (
                          <div className="absolute left-3 mt-1 hidden group-hover:block z-50">
                            <div className="bg-white shadow-lg border rounded-md p-2 min-w-[120px]">
                              {problem.companies.map((company, idx) => (
                                <div
                                  key={idx}
                                  className="text-xs px-2 py-1 hover:bg-gray-100 rounded"
                                >
                                  {company}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </td>

                      {/* ACCEPTANCE */}
                      <td className="px-4 py-3 text-center">
                        {problem.acceptance?.toFixed(1) || 0}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
      </div>
      {loading && (
        <div className="text-center py-6 text-sm text-gray-400 bg-gray-50/50 border-t font-medium animate-pulse">
          Loading more challenges...
        </div>
      )}
      {finalProblems.length === 0 && !loading && (
        <div className="text-center py-12 text-gray-400 font-medium">
          No matching problems found. Try updating your criteria.
        </div>
      )}
    </div>
  );
}