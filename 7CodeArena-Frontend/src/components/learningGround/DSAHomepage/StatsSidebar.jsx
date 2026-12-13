/* Reason: Keeps progress tracking gauges, feature recommendations, streaks counters, and custom visual action prompts isolated. */
import { useNavigate } from "react-router";
import { useState } from "react";

export default function StatsSidebar({ 
  setShowBook, 
  featuredProblems, 
  solvedCount, 
  totalProblems, 
  userStats, 
  todaySolvedProblems 
}) {
  const navigate = useNavigate();
  const [showMore, setShowMore] = useState(false);
  const [showAllToday, setShowAllToday] = useState(false);

const solvedPercentage =
    totalProblems > 0 ? Math.round((solvedCount / totalProblems) * 100) : 0;

   const visibleProblems = showMore
    ? featuredProblems
    : featuredProblems.slice(0, 3);

  const visibleTodayProblems = showAllToday
    ? todaySolvedProblems
    : todaySolvedProblems.slice(0, 3);

   const CircularProgress = ({ percentage, size = 80 }) => {
      const strokeWidth = 8;
      const radius = (size - strokeWidth) / 2;
      const circumference = 2 * Math.PI * radius;
      const offset = circumference - (percentage / 100) * circumference;
  
      return (
        <svg width={size} height={size}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e5e7eb" // bg gray-200
            strokeWidth={strokeWidth}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#10b981" // green-500
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dy="0.3em"
            className="text-sm font-semibold fill-gray-900"
          >
            {percentage}%
          </text>
        </svg>
      );
    };

  return (
    <div className="hidden xl:flex flex-col w-72 gap-4 shrink-0">
      {/* 📘 BOOK CARD */}
          <div className="bg-white rounded-xl border shadow-sm p-4 hover:shadow-md transition">
            <div className="flex flex-col items-center">
              <div
                onClick={() => setShowBook(true)}
                className="w-32 h-40 bg-gradient-to-br from-blue-500 to-indigo-600 
             rounded-lg shadow-lg flex items-center justify-center 
             text-white text-3xl transform transition-transform duration-200 
             hover:scale-105 cursor-pointer"
              >
                📘
              </div>

              <p className="text-sm mt-2 font-medium">Journey Mindmap</p>
            </div>
          </div>

      {/* Featured Problems */}
          <div className="bg-white rounded-xl border shadow-sm p-4">
            <h3 className="text-sm font-semibold mb-3">🔥 Featured Problems</h3>

            {visibleProblems.map((problem, index) => (
              <div
                key={problem._id}
                onClick={() => navigate(`/problem/${problem._id}`)}
                className="cursor-pointer p-2 hover:bg-gray-50 rounded"
              >
                #{index + 1}. {problem.title}
              </div>
            ))}

            {/* 🔥 Show More / Show Less */}
            {featuredProblems.length > 3 && (
              <div className="flex justify-center mt-3">
                <button
                  onClick={() => setShowMore(!showMore)}
                  className="text-blue-600 text-sm font-medium hover:underline cursor-pointer"
                >
                  {showMore ? "Show Less <<" : "Show More >>"}
                </button>
              </div>
            )}
          </div>

      {/* Stats */}
          <div className="bg-white rounded-xl border shadow-sm p-4 flex flex-col gap-4">
            <h3 className="text-sm font-semibold">🔥 Journey Stats</h3>

            {/* Stats Card */}
            <div className="bg-white rounded-xl border shadow-sm p-4 flex flex-col items-center gap-3">
              <h3 className="text-sm font-semibold mb-2">✅ Solved Problems</h3>
              <CircularProgress percentage={solvedPercentage} />
              <p className="text-xs text-gray-500">
                {solvedCount} / {totalProblems} solved
              </p>
            </div>

            <div className="border-t" />

            {/* Streaks */}
            <div className="flex justify-between text-center">
              <div className="flex-1">
                <div className="text-xs text-gray-500">Current Streak 🔥</div>
                <div className="font-bold text-emerald-500">
                  {userStats.currentStreak} days
                </div>
              </div>

              <div className="flex-1">
                <div className="text-xs text-gray-500">Best Streak 🏆</div>
                <div className="font-bold text-amber-500">
                  {userStats.bestStreak} days
                </div>
              </div>
            </div>
          </div>

      {/* Today Solved Problems */}
                <div className="bg-white rounded-xl border shadow-sm p-4">
                  <h3 className="text-sm font-semibold mb-3">
                    🔥 Today Solved Problems
                  </h3>
      
                  {todaySolvedProblems.length === 0 ? (
                    <div className="text-xs text-gray-400 text-center py-2">
                      No problems solved today 🚀
                    </div>
                  ) : (
                    <>
                      {visibleTodayProblems.map((problem, index) => (
                        <div
                          key={problem._id}
                          onClick={() => navigate(`/problem/${problem._id}`)}
                          className="cursor-pointer p-2 hover:bg-gray-50 rounded"
                        >
                          #{index + 1} {problem.title}
                        </div>
                      ))}
      
                      {/* 🔥 Show More / Show Less */}
                      {todaySolvedProblems.length > 3 && (
                        <div className="flex justify-center mt-3">
                          <button
                            onClick={() => setShowAllToday(!showAllToday)}
                            className="text-blue-600 text-sm font-medium hover:underline cursor-pointer"
                          >
                            {showAllToday ? "Show Less <<" : "Show More >>"}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
    </div>
  );
}