/* Reason: Decouples activity map tracking calculation matrix blocks, rendering optimizations, and statistics breakdowns. */
import { useState } from "react";

export default function JourneyHeatmap({ activityMap, stats }) {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [showAllMonths, setShowAllMonths] = useState(false);
  
    const currentMonth = new Date().getMonth();

  const getColor = (c) => {
      if (!c) return "bg-gray-100";
      if (c < 2) return "bg-green-200";
      if (c < 4) return "bg-green-400";
      if (c < 6) return "bg-green-600";
      return "bg-green-800";
    };

  const generateYearDays = (year, activityMap) => {
    const start = new Date(year, 0, 1);
    const end = new Date(year, 11, 31);

    const days = [];

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const key = d.toISOString().split("T")[0];

      days.push({
        date: key,
        count: activityMap[key] || 0,
        day: d.getDay(),
        month: d.getMonth(),
      });
    }

    return days;
  };

  const groupByMonth = (days) => {
    const months = [];

    let currentMonth = [];
    let currentMonthIndex = days[0]?.month;

    days.forEach((d) => {
      if (d.month !== currentMonthIndex) {
        months.push({ month: currentMonthIndex, days: currentMonth });
        currentMonth = [];
        currentMonthIndex = d.month;
      }
      currentMonth.push(d);
    });

    months.push({ month: currentMonthIndex, days: currentMonth });

    return months;
  };

  const buildWeeks = (days) => {
    const weeks = [];
    let week = [];

    const firstDay = days[0].day;

    // fill start offset
    for (let i = 0; i < firstDay; i++) {
      week.push(null);
    }

    days.forEach((d) => {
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

    return weeks;
  };

  const days = generateYearDays(selectedYear, activityMap);

  const months = groupByMonth(days);

  const visibleMonths = showAllMonths
    ? months
    : months.filter(
        (m) => m.month === currentMonth || m.month === (currentMonth + 1) % 12,
      );

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4">
            {/* Header */}
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-semibold">🔥 Journey Activity</h3>
    
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="text-xs border rounded px-2 py-1 cursor-pointer"
              >
                {[2026, 2025, 2024].map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </div>
    
            {/* Months Grid */}
            <div className="flex flex-wrap gap-4">
              {visibleMonths.map((m, i) => {
                const weeks = buildWeeks(m.days);
                const monthName = new Date(selectedYear, m.month).toLocaleString(
                  "default",
                  { month: "short" },
                );
    
                return (
                  <div key={i} className="flex flex-col items-center">
                    {/* ✅ Centered Month */}
                    <div className="text-xs text-gray-400 mb-2 text-center">
                      {monthName}
                    </div>
    
                    <div className="flex">
                      {/* ✅ NEW GRID SYSTEM */}
                      <div
                        className="grid"
                        style={{
                          gridTemplateColumns: `auto repeat(${weeks.length}, 12px)`,
                          gridTemplateRows: "repeat(7, 12px)",
                          gap: "2px",
                        }}
                      >
                        {/* ✅ Weekday Labels (perfectly aligned rows) */}
                        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
                          (day, i) => (
                            <div
                              key={day}
                              style={{ gridColumn: 1, gridRow: i + 1 }}
                              className="text-[10px] text-gray-400 pr-1 flex items-center"
                            >
                              {day}
                            </div>
                          ),
                        )}
    
                        {/* ✅ Heatmap boxes */}
                        {weeks.map((week, colIndex) =>
                          week.map((day, rowIndex) => (
                            <div
                              key={`${colIndex}-${rowIndex}`}
                              style={{
                                gridColumn: colIndex + 2,
                                gridRow: rowIndex + 1,
                              }}
                              title={day ? `${day.date} • ${day.count}` : ""}
                              className={`w-3 h-3 rounded-sm ${
                                day ? getColor(day.count) : "bg-transparent"
                              }`}
                            />
                          )),
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
    
            {/* Legend */}
            <div className="flex justify-end items-center gap-1 mt-3 text-xs text-gray-400">
              <span>Less</span>
    
              <div className="relative group">
                <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded">
                  0
                </div>
              </div>
    
              <div className="relative group">
                <div className="w-3 h-3 bg-green-200 rounded-sm"></div>
                <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded">
                  &lt; 2
                </div>
              </div>
    
              <div className="relative group">
                <div className="w-3 h-3 bg-green-400 rounded-sm"></div>
                <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded">
                  &lt; 4
                </div>
              </div>
    
              <div className="relative group">
                <div className="w-3 h-3 bg-green-600 rounded-sm"></div>
                <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded">
                  &lt; 6
                </div>
              </div>
    
              <div className="relative group">
                <div className="w-3 h-3 bg-green-800 rounded-sm"></div>
                <div className="absolute whitespace-nowrap bottom-5 left-1/2 -translate-x-1/2 hidden group-hover:block bg-black text-white text-[10px] px-2 py-1 rounded">
                  &gt; 6
                </div>
              </div>
    
              <span>More</span>
            </div>
    
            <div className="flex justify-center mt-3 mb-3 ">
              <button
                onClick={() => setShowAllMonths((prev) => !prev)}
                className="text-xs text-blue-500 hover:underline cursor-pointer"
              >
                {showAllMonths
                  ? "Show Less <<"
                  : `Show More >>(${months.length - visibleMonths.length} months)`}
              </button>
            </div>
    
            <div className="border-t" />
    
            {/* Time Stats */}
            <div className="grid grid-cols-2 gap-3 mt-3 text-center">
              <div>
                <div className="text-xs text-gray-500">Solved Today</div>
                <div className="font-semibold text-emerald-500">{stats.today}</div>
              </div>
    
              <div>
                <div className="text-xs text-gray-500">This Week</div>
                <div className="font-semibold">{stats.week}</div>
              </div>
    
              <div>
                <div className="text-xs text-gray-500">This Month</div>
                <div className="font-semibold">{stats.month}</div>
              </div>
    
              <div>
                <div className="text-xs text-gray-500">This Year</div>
                <div className="font-semibold">{stats.year}</div>
              </div>
            </div>
          </div>
  );
}