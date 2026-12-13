import { useEffect, useState, useRef, useCallback } from "react";
import { NavLink, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import axiosClient from "../../utils/axiosClient";
import { motion } from "framer-motion";
import HTMLFlipBook from "react-pageflip";

import Header2 from "../../components/learningGround/Header";
import Footer2 from "../../components/learningGround/Footer";

import FilterPanel from "../../components/learningGround/DSAHomepage/FilterPanel";
import ProblemTable from "../../components/learningGround/DSAHomepage/ProblemTable";
import StatsSidebar from "../../components/learningGround/DSAHomepage/StatsSidebar";
import JourneyHeatmap from "../../components/learningGround/DSAHomepage/JourneyHeatmap";

function Homepage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const [problems, setProblems] = useState([]);
    const [showCompanies, setShowCompanies] = useState(false);
    const [showAll, setShowAll] = useState(false);

  const [solvedProblems, setSolvedProblems] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [featuredProblems, setFeaturedProblems] = useState([]);
  const [totalProblems, setTotalProblems] = useState(0);
  const [problemsSolvedToday, setProblemsSolvedToday] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [showBook, setShowBook] = useState(false);
  
  const [userStats, setUserStats] = useState({
    currentStreak: 0,
    bestStreak: 0,
    lastActivityDate: null,
  });
  const [stats, setStats] = useState({
    today: 0,
    week: 0,
    month: 0,
    year: 0,
  });
  const [activityMap, setActivityMap] = useState({});

  const toDateString = (date) => new Date(date).toDateString();
  const solvedCount = problems.filter((p) => p.userStatus).length;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const todaySolvedProblems = problems.filter(
    (p) => p.userStatus && p.solvedAt && new Date(p.solvedAt) >= startOfDay,
  );


  // ✅ UPDATED FILTERS
  const [filters, setFilters] = useState({
    difficulty: "all",
    tags: [], // ✅ MULTI TAG
    companies: [],
    stage: "all", // ✅ NEW
    status: "all",
    search: "",
    sort: "all",
  });

  const navigate = useNavigate();

  // 🔥 FETCH PROBLEMS
  const fetchProblems = async (reset = false) => {
    if (loading || (!hasMore && !reset)) return;

    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: reset ? 1 : page,
        limit: 20,
        ...(filters.difficulty !== "all" && { difficulty: filters.difficulty }),
        ...(filters.tags.length > 0 && { tags: filters.tags.join(",") }), // ✅ MULTI TAG
        ...(filters.companies.length > 0 && {
          companies: filters.companies.join(","),
        }),
        ...(filters.stage !== "all" && { stage: filters.stage }), // ✅ STAGE
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.search && { search: filters.search }),
        ...(filters.sort !== "all" && { sort: filters.sort }), // ✅ add sort here
      });

      const { data } = await axiosClient.get(`/problem/getAllProblem?${query}`);

      setUserStats(data.userStats);
      setActivityMap(data.activityMap);
      setStats(data.stats);

      const newProblems = data.problems || [];

      setProblems((prev) => {
        const map = new Map();

        (reset ? newProblems : [...prev, ...newProblems]).forEach((p) => {
          map.set(p._id, p);
        });

        return Array.from(map.values());
      });
      setHasMore((reset ? 1 : page) < data.totalPages);

      setTotalProblems(data.totalProblems || 0);
    } catch (error) {
      console.error("Error fetching problems:", error);
    } finally {
      setLoading(false);
    }
  };

  const BookModal = ({ onClose }) => {
    const bookRef = useRef();
    const [page, setPage] = useState(0);
    const [dragX, setDragX] = useState(0);

    const pages = [
      "📘 DSA Roadmap",
      "Welcome",
      "Stage 1: Basics",
      "Stage 2: Arrays",
      "Stage 3: Strings",
      "Stage 4: Linked List",
      "Stage 5: Trees",
      "Stage 6: Graphs",
      "Advanced Topics",
      "🎉 The End",
    ];

    const isCover = page === 0;
    const isEnd = page >= pages.length - 1;
    const allowDrag = isCover || isEnd;

    return (
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
      >
        <div className="relative">
          {/* 📖 BOOK + CLOSE BUTTON WRAPPER (moves together) */}
          <motion.div
            drag={allowDrag ? "x" : false}
            dragConstraints={{ left: -150, right: 150 }}
            dragElastic={0.2}
            onDrag={(e, info) => {
              if (!allowDrag) return;
              setDragX(info.offset.x);
            }}
            onDragEnd={(e, info) => {
              if (!allowDrag) return;

              if (info.offset.x > 80) {
                bookRef.current.pageFlip().flipPrev();
              }
              if (info.offset.x < -80) {
                bookRef.current.pageFlip().flipNext();
              }

              setDragX(0);
            }}
            className="relative"
            style={{ perspective: 2000 }}
          >
            {/* 📖 BOOK */}
            <HTMLFlipBook
              width={320}
              height={420}
              size="fixed"
              usePortrait={false}
              showCover={true}
              drawShadow={false}
              flippingTime={1000}
              maxShadowOpacity={0.8}
              ref={bookRef}
              onFlip={(e) => setPage(e.data)}
              className="shadow-2xl"
            >
              {pages.map((content, index) => {
                const isLeft = index % 2 === 0;
                const isMiddle = page !== 0 && page < pages.length - 1;

                const rotate = allowDrag ? dragX / 15 : 0;
                const bend = allowDrag ? dragX / 300 : 0;

                return (
                  <div
                    key={index}
                    className="relative bg-[#fdfcf7] border flex items-center justify-center text-lg font-semibold"
                    style={{
                      transform: `
                                            perspective(1200px)
                                            rotateY(${isLeft ? rotate : -rotate}deg)
                                            scaleX(${1 - Math.abs(bend)})
                                        `,
                      transition: "transform 0.2s ease",

                      borderRadius: isLeft
                        ? "0px 12px 12px 0px"
                        : "12px 0px 0px 12px",

                      boxShadow: isMiddle
                        ? isLeft
                          ? "inset -12px 0 25px rgba(0,0,0,0.2)"
                          : "inset 12px 0 25px rgba(0,0,0,0.2)"
                        : "none",
                    }}
                  >
                    {content}

                    {/* gradient */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: isLeft
                          ? "linear-gradient(to right, rgba(0,0,0,0.15), transparent)"
                          : "linear-gradient(to left, rgba(0,0,0,0.15), transparent)",
                        opacity: isMiddle ? 0.6 : 0,
                      }}
                    />

                    {/* page number */}
                    <span className="absolute bottom-2 right-3 text-xs text-gray-400">
                      {index + 1}
                    </span>
                  </div>
                );
              })}
            </HTMLFlipBook>

            {/* ❌ CLOSE BUTTON (NOW MOVES WITH BOOK) */}
            <button
              onClick={onClose}
              className="
                            absolute 
                            -top-5 -right-5
                            w-11 h-11
                            rounded-full
                            bg-red-500 text-white
                            flex items-center justify-center
                            shadow-xl
                            hover:bg-red-600
                            transition
                        "
            >
              ✕
            </button>
          </motion.div>
        </div>
      </motion.div>
    );
  };


  useEffect(() => {
    if (searchInput === filters.search) return; // don't trigger if already same

    const delay = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      setProblems([]);
      setFilters((prev) => ({ ...prev, search: searchInput }));
    }, 500);

    return () => clearTimeout(delay);
  }, [searchInput]);

  useEffect(() => {
    if (!solvedProblems.length) return;

    // Unique solved dates
    const dates = [
      ...new Set(solvedProblems.map((p) => toDateString(p.solvedAt))),
    ].sort((a, b) => new Date(a) - new Date(b)); // ASC order

    let maxStreak = 0;
    let current = 1;

    for (let i = 1; i < dates.length; i++) {
      const prev = new Date(dates[i - 1]);
      const curr = new Date(dates[i]);

      const diff = (curr - prev) / (1000 * 60 * 60 * 24);

      if (diff === 1) {
        current++;
      } else {
        maxStreak = Math.max(maxStreak, current);
        current = 1;
      }
    }

    maxStreak = Math.max(maxStreak, current);

    // 🔥 CURRENT STREAK (from today backward)
    let streak = 0;
    let today = new Date();

    const dateSet = new Set(dates);

    while (dateSet.has(today.toDateString())) {
      streak++;
      today.setDate(today.getDate() - 1);
    }

    setCurrentStreak(streak);
    setBestStreak(maxStreak);
  }, [solvedProblems]);

  useEffect(() => {
    if (!solvedProblems.length) return;

    const now = new Date();

    const todayStr = toDateString(now);

    const weekStart = new Date();
    weekStart.setDate(now.getDate() - 6);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    let today = 0,
      week = 0,
      month = 0,
      year = 0;

    solvedProblems.forEach((p) => {
      const d = new Date(p.solvedAt);

      if (toDateString(d) === todayStr) today++;

      if (d >= weekStart) week++;

      if (d >= monthStart) month++;

      if (d >= yearStart) year++;
    });

    setStats({ today, week, month, year });
  }, [solvedProblems]);

  // 🔥 FETCH ON PAGE
  useEffect(() => {
    if (page === 1) return; // 🚫 prevent duplicate first fetch
    fetchProblems();
  }, [page]);

  // 🔥 FILTER RESET FETCH
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setProblems([]);
    fetchProblems(true);
  }, [
    filters.difficulty,
    filters.tags,
    filters.companies,
    filters.stage,
    filters.search,
    filters.sort,
  ]);

  // 🔥 SOLVED
  useEffect(() => {
    const fetchSolved = async () => {
      try {
        const { data } = await axiosClient.get("/problem/problemSolvedByUser");
        setSolvedProblems(Array.isArray(data) ? data : data.problems || []);
      } catch (err) {
        console.error(err);
      }
    };

    if (user) fetchSolved();
  }, [user]);

  // 🔥 FEATURED
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await axiosClient.get("/problem/getFeaturedProblems");
        setFeaturedProblems(data.problems || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchFeatured();
  }, []);

  useEffect(() => {
    setShowAll(false); // reset when switching tabs
  }, [showCompanies]);

  // 🔥 INFINITE SCROLL
  const observer = useRef();

  const lastProblemRef = useCallback(
    (node) => {
      if (loading) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prev) => prev + 1);
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore],
  );

  // 🔥 STATUS FILTER
  const finalProblems = problems.filter((problem) => {
    const isSolved = problem.userStatus === "accepted";

    if (filters.status === "solved") return isSolved;
    if (filters.status === "unsolved") return !isSolved;

    return true;
  });

  const getDifficultyColor = (difficulty) => {
  switch (difficulty) {
    case "Basic":
      return "text-gray-500";
    case "Easy":
      return "text-emerald-500";
    case "Medium":
      return "text-amber-500";
    case "Hard":
      return "text-rose-500";
    default:
      return "text-gray-500";
  }
};

  return (
  <div className="min-h-screen bg-[#fafafa] text-gray-900 relative">
    <Header2 />

    {/* ================================
        MAIN PAGE - BLURRED PREVIEW
    ================================= */}
    <div className="relative">

      
        <main className="max-w-[1400px] mx-auto px-4 py-6 flex gap-6">

          <div className="flex-1 min-w-0">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              searchInput={searchInput}
              setSearchInput={setSearchInput}
              problems={problems}
            />

            <ProblemTable
              finalProblems={finalProblems}
              lastProblemRef={lastProblemRef}
              getDifficultyColor={getDifficultyColor}
              loading={loading}
            />
          </div>

          <div className="hidden xl:flex flex-col w-72 gap-4 shrink-0">
            <StatsSidebar
              setShowBook={setShowBook}
              featuredProblems={featuredProblems}
              solvedCount={solvedCount}
              totalProblems={totalProblems}
              userStats={userStats}
              todaySolvedProblems={todaySolvedProblems}
            />

            <JourneyHeatmap
              activityMap={activityMap}
              stats={stats}
            />
          </div>

        </main>
      

      

    </div>

    <Footer2 />

    {/* Existing Book Modal */}
    {showBook && (
      <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">

        {/* Click outside to close */}
        <div
          className="absolute inset-0"
          onClick={() => setShowBook(false)}
        />

        <BookModal
          onClose={() => setShowBook(false)}
        />

      </div>
    )}
  </div>
);
}

export default Homepage;
