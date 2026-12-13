/* Reason: Decouples calendar array calculations using useMemo hooks to prevent unnecessary matrix regenerations on filter toggles. Added full data fallbacks for activity maps and statistical readouts. */
import { useState, useMemo } from "react";

export default function JourneyHeatmap({ activityMap = {}, stats = {} }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [showAllMonths, setShowAllMonths] = useState(false);

  const currentMonth = new Date().getMonth();

  // 🎨 Evaluate heat density grid colors
  const getColor = (c) => {
    if (!c) return "bg-gray-100";
    if (c < 2) return "bg-green-200";
    if (c < 4) return "bg-green-400";
    if (c < 6) return "bg-green-600";
    return "bg-green-800";
  };

  // 📆 Process and structure calendar grid datasets safely with performance caching
  const processedCalendarData = useMemo(() => {
    const start = new Date(selectedYear, 0, 1);
    const end = new Date(selectedYear, 11, 31);
    const days = [];

    // 1. Generate daily coordinate matrices
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().split("T")[0];
      days.push({
        date: key,
        count: activityMap[key] || 0,
        day: d.getDay(),
        month: d.getMonth(),
      });
    }

    // 2. Group matrix chunks into month categories
    const monthsGrouped = [];
    let currentMonthGroup = [];
    let currentMonthIndex = days[0]?.month;

    days.forEach((d) => {
      if (d.month !== currentMonthIndex) {
        monthsGrouped.push({ month: currentMonthIndex, days: currentMonthGroup });
        currentMonthGroup = [];
        currentMonthIndex = d.month;
      }
      currentMonthGroup.push(d);
    });

    if (currentMonthGroup.length) {
      monthsGrouped.push({ month: currentMonthIndex, days: currentMonthGroup });
    }

    // 3. Transform clustered items into fixed 7xY columns
    return monthsGrouped.map((m) => {
      const weeks = [];
      let week = [];
      const firstDayOffset = m.days[0].day;

      // Pad starting day offsets
      for (let i = 0; i < firstDayOffset; i++) {
        week.push(null);
      }

      m.days.forEach((d) => {
        week.push(d);
        if (week.length === 7) {
          weeks.push(week);
          week = [];
        }
      });

      if (week.length) {
        while (week.length < 7) week.push(null);
        weeks.push(week);
      }

      return {
        month: m.month,
        weeks,
      };
    });
  }, [selectedYear, activityMap]);

  // 🎛️ Filter visual month grids down to structural range boundaries
  const visibleMonths = useMemo(() => {
    if (showAllMonths) return processedCalendarData;
    return processedCalendarData.filter(
      (m) => m.month === currentMonth || m.month === (currentMonth + 1) % 12
    );
  }, [showAllMonths, processedCalendarData, currentMonth]);

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4">
      {/* Header Panel Option Selector */}
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-sm font-semibold">🔥 Journey Activity</h3>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          className="text-xs border rounded px-2 py-1 cursor-pointer bg-white focus:outline-none"
        >
          {[2026, 2025, 2024].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Structured Months Heatmap Grid Container */}
      <div className="flex flex-wrap gap-4">
        {visibleMonths.map((m) => {
          const monthName = new Date(selectedYear, m.month).toLocaleString("default", {
            month: "short",
          });

          return (
            <div key={m.month} className="flex flex-col items-center">
              {/* Centered Month Header */}
              <div className="text-xs text-gray-400 mb-2 text-center font-medium">
                {monthName}
              </div>

              <div className="flex">
                {/* CSS Grid Matrix Core Layout */}
                <div
                  className="grid"
                  style={{
                    gridTemplateColumns: `auto repeat(${m.weeks.length}, 12px)`,
                    gridTemplateRows: "repeat(7, 12px)",
                    gap: "2px",
                  }}
                >
                  {/* Row Weekday Typography Markers */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day, idx) => (
                    <div
                      key={day}
                      style={{ gridColumn: 1, gridRow: idx + 1 }}
                      className="text-[10px] text-gray-400 pr-1 flex items-center select-none"
                    >
                      {day}
                    </div>
                  ))}

                  {/* Individual Day Coordinate Elements Mapping */}
                  {m.weeks.map((week, colIndex) =>
                    week.map((day, rowIndex) => (
                      <div
                        key={`${colIndex}-${rowIndex}`}
                        style={{
                          gridColumn: colIndex + 2,
                          gridRow: rowIndex + 1,
                        }}
                        title={day ? `${day.date} • ${day.count} contributions` : ""}
                        className={`w-3 h-3 rounded-sm transition-colors duration-200 ${
                          day ? getColor(day.count) : "bg-transparent"
                        }`}
                      />
                    ))
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend Information Box */}
      <div className="flex justify-end items-center gap-1 mt-3 text-xs text-gray-400 select-none">
        <span>Less</span>

        <div className="relative group">
          <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
          <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded shadow-md z-10">
            0
          </div>
        </div>

        <div className="relative group">
          <div className="w-3 h-3 bg-green-200 rounded-sm"></div>
          <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded shadow-md z-10">
            less than 2
          </div>
        </div>

        <div className="relative group">
          <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
          <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded shadow-md z-10">
            less than 4
          </div>
        </div>

        <div className="relative group">
          <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
          <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded shadow-md z-10">
            less than 6
          </div>
        </div>

        <div className="relative group">
          <div className="w-3 h-3 bg-green-800 rounded-sm"></div>
          <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded shadow-md z-10">
            greater than 6
          </div>
        </div>

        <span>More</span>
      </div>

      {/* View Toggle Footer Area */}
      <div className="flex justify-center mt-3 mb-3">
        <button
          onClick={() => setShowAllMonths((prev) => !prev)}
          className="text-xs text-blue-500 hover:text-blue-600 font-medium transition-colors cursor-pointer"
        >
          {showAllMonths
            ? "Show Less <<"
            : `Show More >> (${processedCalendarData.length - visibleMonths.length} months)`}
        </button>
      </div>

      <div className="border-t border-gray-100" />

      {/* Aggregate Analytical Productivity Metrics Panel */}
      <div className="grid grid-cols-2 gap-3 mt-3 text-center">
        <div>
          <div className="text-xs text-gray-500">Solved Today</div>
          <div className="font-semibold text-emerald-500">{stats.today ?? 0}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">This Week</div>
          <div className="font-semibold text-gray-800">{stats.week ?? 0}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">This Month</div>
          <div className="font-semibold text-gray-800">{stats.month ?? 0}</div>
        </div>

        <div>
          <div className="text-xs text-gray-500">This Year</div>
          <div className="font-semibold text-gray-800">{stats.year ?? 0}</div>
        </div>
      </div>
    </div>
  );
}