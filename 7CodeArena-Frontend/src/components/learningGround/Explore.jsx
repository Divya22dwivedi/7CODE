import Header2 from "./Header";
import Footer2 from "./Footer";
import axiosClient from "../../utils/axiosClient";

import { PieChart, Pie, Tooltip, Cell } from "recharts";
import { useState, useEffect } from "react";

const COLORS = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444"];


/* =========================
   🔢 COUNT ANIMATION
========================= */

const useCountUp = (end, duration = 900) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const step = end / (duration / 16);

    const timer = setInterval(() => {
      start += step;

      if (start >= end) {
        setValue(end);
        clearInterval(timer);
      } else {
        setValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [end, duration]);

  return value;
};


/* =========================
   ✨ GLASS CARD
========================= */

const GlassCard = ({ children, gradient }) => (
  <div
    className="
      p-5 rounded-2xl
      border border-white/20
      shadow-xl
      relative overflow-hidden
      transition-transform duration-200 ease-out
      hover:scale-[1.04]
      will-change-transform
    "
    style={{
      background: `linear-gradient(135deg, ${gradient})`,
    }}
  >
    <div className="absolute inset-0 bg-white/10 backdrop-blur-xl"></div>

    <div className="relative z-10">
      {children}
    </div>
  </div>
);


/* =========================
   🚧 COMING SOON CARD
========================= */

const ComingSoonCard = ({
  title,
  gradient,
  children,
}) => (
  <div
    className="
      relative
      overflow-hidden
      rounded-2xl
      border border-white/20
      shadow-xl
      min-h-[260px]
    "
    style={{
      background: `linear-gradient(135deg, ${gradient})`,
    }}
  >
    {/* Glass overlay */}
    <div
      className="
        absolute inset-0
        bg-white/10
        backdrop-blur-xl
      "
    />

    {/* Actual content - blurred */}
    <div
      className="
        relative z-10
        h-full
        p-5
        blur-[5px]
        opacity-60
        pointer-events-none
        select-none
      "
    >
      {children}
    </div>

    {/* Coming Soon Overlay */}
    <div
      className="
        absolute inset-0
        z-20
        flex items-center justify-center
        bg-black/20
        backdrop-blur-[2px]
      "
    >
      <div
        className="
          px-6 py-3
          rounded-full
          bg-white/15
          border border-white/30
          backdrop-blur-md
          shadow-lg
        "
      >
        <span
          className="
            text-white
            font-bold
            text-sm
            tracking-widest
            uppercase
          "
        >
          🚀 Coming Soon
        </span>
      </div>
    </div>
  </div>
);


/* =========================
   📊 STATS GRID
========================= */

const StatsGrid = ({ stats }) => {
  const items = [
    {
      label: "Total Accounts",
      value: stats.totalUsers,
      gradient: "#6366f1, #a855f7",
    },
    {
      label: "DAU",
      value: 0,
      gradient: "#3b82f6, #06b6d4",
    },
    {
      label: "Games",
      value: 0,
      gradient: "#10b981, #22c55e",
    },
    {
      label: "Tournaments",
      value: 0,
      gradient: "#fb923c, #f43f5e",
    },
    {
      label: "Lines of Code",
      value: 0,
      gradient: "#ec4899, #d946ef",
    },
    {
      label: "Avg Win Time",
      value: 0,
      gradient: "#374151, #111827",
      suffix: "min",
    },
  ];

  return (
    <div
      className="
        grid
        grid-cols-2
        md:grid-cols-3
        lg:grid-cols-6
        gap-4
      "
    >
      {items.map((item, i) => (
        <GlassCard
          key={i}
          gradient={item.gradient}
        >
          <p className="text-xs opacity-80">
            {item.label}
          </p>

          <AnimatedNumber
            value={item.value}
            suffix={item.suffix}
          />
        </GlassCard>
      ))}
    </div>
  );
};


/* =========================
   🔢 ANIMATED NUMBER
========================= */

const AnimatedNumber = ({
  value,
  suffix = "",
}) => {
  const count = useCountUp(value);

  return (
    <p className="text-2xl font-bold mt-1">
      {count.toLocaleString()}+
      {suffix}
    </p>
  );
};


/* =========================
   🏆 PODIUM CONTENT
========================= */

const PodiumContent = ({
  title,
  data,
}) => {
  const [first, second, third] = data;

  return (
    <>
      <h3 className="mb-12 font-semibold">
        {title}
      </h3>

      <div
        className="
          flex
          justify-center
          items-end
          gap-3
          h-48
        "
      >
        <PodiumItem
          {...second}
          rank={2}
        />

        <PodiumItem
          {...first}
          rank={1}
          isWinner
        />

        <PodiumItem
          {...third}
          rank={3}
        />
      </div>
    </>
  );
};


/* =========================
   🏆 PODIUM ITEM
========================= */

const PodiumItem = ({
  rank,
  name,
  score,
  isWinner,
}) => {
  const height =
    rank === 1
      ? "h-36"
      : rank === 2
      ? "h-28"
      : "h-24";

  return (
    <div
      className="
        flex
        flex-col
        items-center
        w-24
      "
    >
      <div
        className={`
          w-14 h-14
          rounded-full
          mb-2
          ${
            isWinner
              ? "bg-yellow-400"
              : "bg-white/60"
          }
        `}
      />

      <p className="text-xs text-center">
        {name}
      </p>

      <p className="text-[10px] opacity-80">
        {score}+
      </p>

      <div
        className={`
          w-full
          ${height}
          rounded-t-lg
          flex
          items-center
          justify-center
          font-bold
          text-gray-900

          ${
            rank === 1
              ? "bg-yellow-400"
              : rank === 2
              ? "bg-gray-300"
              : "bg-orange-400"
          }
        `}
      >
        {rank}
      </div>
    </div>
  );
};


/* =========================
   🌍 REGION CONTENT
========================= */

const RegionContent = ({
  title,
  data,
}) => {
  const [first, second, third] = data;

  return (
    <>
      <h3 className="mb-6 font-semibold">
        {title}
      </h3>

      <div
        className="
          flex
          justify-center
          items-end
          gap-3
          h-48
        "
      >
        <PodiumItem
          name={second.name}
          score={second.users}
          rank={2}
        />

        <PodiumItem
          name={first.name}
          score={first.users}
          rank={1}
          isWinner
        />

        <PodiumItem
          name={third.name}
          score={third.users}
          rank={3}
        />
      </div>
    </>
  );
};


/* =========================
   📊 MAIN PAGE
========================= */

const ExplorePage = () => {
  const [totalUsers, setTotalUsers] = useState(0);

  // ==========================================
  // Theme Synchronization Logic
  // ==========================================
  const checkTheme = () => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("login-theme") === "dark" ||
        document.documentElement.dataset.theme === "dark" ||
        document.documentElement.classList.contains("dark")
      );
    }
    return false;
  };

  const [isDark, setIsDark] = useState(checkTheme);

  useEffect(() => {
    setIsDark(checkTheme()); 

    const observer = new MutationObserver(() => {
      setIsDark(checkTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const handleStorage = () => setIsDark(checkTheme());
    window.addEventListener("storage", handleStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axiosClient.get("/user/explore/stats");
        console.log("EXPLORE STATS:", response.data);
        setTotalUsers(response.data.totalUsers);
      } catch (error) {
        console.error("Failed to fetch total accounts:", error);
      }
    };

    fetchStats();
  }, []);

  const stats = {
    totalUsers: totalUsers,
    dau: 113,
    activeBattleUsers: 532,
    totalGames: 5742,
    totalTournaments: 345,
    avgBattleTime: 12,
    totalLOC: 141278,

    currentCountryTop3: [
      { name: "Revathi", score: 9821 },
      { name: "Sky", score: 9540 },
      { name: "Kunal", score: 9321 },
    ],

    previousCountryTop3: [
      { name: "Nidhi", score: 9400 },
      { name: "Saket", score: 9300 },
      { name: "Krishna", score: 9100 },
    ],

    cleanSweepTop3: [
      { name: "ShadowCoder", score: 12 },
      { name: "BugHunter", score: 10 },
      { name: "FastAlgo", score: 9 },
    ],

    legendaryTop3: [
      { name: "CodeTitan", score: 5 },
      { name: "AlgoKing", score: 4 },
      { name: "BinaryGod", score: 3 },
    ],

    guild: {
      current: "CodeWarriors",
      diff: 120,
    },

    languages: [
      { name: "JavaScript", value: 40 },
      { name: "C++", value: 25 },
      { name: "Python", value: 20 },
      { name: "Java", value: 15 },
    ],

    topRegions: [
      { name: "India", users: 54000 },
      { name: "USA", users: 22000 },
      { name: "Germany", users: 12000 },
    ],
  };

  return (
    <div
      className="
        min-h-screen
        flex
        flex-col
        text-white
        transition-colors
        duration-500
      "
    >
      <Header2 />

      <main
        className="
          flex-grow
          py-10
          transition-colors
          duration-500
        "
        style={{
          // Uses your exact original gradient for light mode, and #0B1120 for dark mode
          background: isDark
            ? "#0B1120"
            : "linear-gradient(135deg, #1e3c72 0%, #2a5298 40%, #6dd5ed 100%)",
        }}
      >
        <div
          className="
            max-w-7xl
            mx-auto
            px-4
            space-y-10
          "
        >
          {/* =========================
              BADGE
          ========================= */}
          <div className="flex justify-center w-full">
            <span
              className="
                inline-flex
                items-center
                gap-1.5
                px-3 py-1.5
                rounded-full
                text-sm
                font-semibold
                tracking-wide
                uppercase
                bg-white/[0.06]
                border
                border-white/10
                text-cyan-400
                backdrop-blur-md
                shadow-sm
              "
            >
              <span
                className="
                  w-1.5 h-1.5
                  rounded-full
                  bg-cyan-400
                  animate-pulse
                "
              />
              7CodeArena Live Stats 🚀
            </span>
          </div>

          {/* =========================
              STATS
          ========================= */}
          <StatsGrid stats={stats} />

          {/* =========================
              LEADERBOARDS
          ========================= */}
          <div
            className="
              grid
              md:grid-cols-2
              gap-6
            "
          >
            <ComingSoonCard
              title="🏆 Current Country Leaderboard"
              gradient="#1e3a8a, #6dd5ed"
            >
              <PodiumContent
                title="🏆 Current Country Leaderboard"
                data={stats.currentCountryTop3}
              />
            </ComingSoonCard>

            <ComingSoonCard
              title="📉 Previous Country Leaderboard"
              gradient="#1e3a8a, #6dd5ed"
            >
              <PodiumContent
                title="📉 Previous Country Leaderboard"
                data={stats.previousCountryTop3}
              />
            </ComingSoonCard>

            <ComingSoonCard
              title="⚡ Clean Sweep Coders (7h)"
              gradient="#1e3a8a, #6dd5ed"
            >
              <PodiumContent
                title="⚡ Clean Sweep Coders (7h)"
                data={stats.cleanSweepTop3}
              />
            </ComingSoonCard>

            <ComingSoonCard
              title="🏅 Legendary Achievements (24h)"
              gradient="#1e3a8a, #6dd5ed"
            >
              <PodiumContent
                title="🏅 Legendary Achievements (24h)"
                data={stats.legendaryTop3}
              />
            </ComingSoonCard>
          </div>

          {/* =========================
              TOP REGIONS
          ========================= */}
          <ComingSoonCard
            title="🌍 Top Regions"
            gradient="#0ea5e9, #6366f1"
          >
            <RegionContent
              title="🌍 Top Regions"
              data={stats.topRegions}
            />
          </ComingSoonCard>

          {/* =========================
              MOST USED LANGUAGES
          ========================= */}
          <ComingSoonCard
            title="💻 Most Used Languages"
            gradient="#0f172a, #1e293b"
          >
            <div>
              <h3 className="mb-4">
                💻 Most Used Languages
              </h3>

              <div className="flex justify-center">
                <PieChart
                  width={450}
                  height={300}
                >
                  <Pie
                    data={stats.languages}
                    dataKey="value"
                    // Custom label ensures it stays white and visible on both backgrounds
                    label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
                      const RADIAN = Math.PI / 180;
                      const radius = innerRadius + (outerRadius - innerRadius) * 1.4;
                      const x = cx + radius * Math.cos(-midAngle * RADIAN);
                      const y = cy + radius * Math.sin(-midAngle * RADIAN);
                      return (
                        <text
                          x={x}
                          y={y}
                          fill="#ffffff"
                          textAnchor={x > cx ? 'start' : 'end'}
                          dominantBaseline="central"
                          fontSize={12}
                          fontWeight={500}
                        >
                          {`${name} ${(percent * 100).toFixed(0)}%`}
                        </text>
                      );
                    }}
                  >
                    {stats.languages.map((_, i) => (
                      <Cell
                        key={i}
                        fill={COLORS[i]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
            </div>
          </ComingSoonCard>
        </div>
      </main>

      <Footer2 />
    </div>
  );
};

export default ExplorePage;