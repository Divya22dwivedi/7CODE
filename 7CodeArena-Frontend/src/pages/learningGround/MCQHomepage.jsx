import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router";
import { useSelector } from "react-redux";
import axiosClient from "../../utils/axiosClient";
import { motion } from "framer-motion";
import HTMLFlipBook from "react-pageflip";

import Header2 from "../../components/learningGround/Header";
import Footer2 from "../../components/learningGround/Footer";

// Remapped to specific MCQ counterparts
import QuestionTable from "../../components/learningGround/MCQHomepage/MCQQuestionTable";
import FilterPanel from '../../components/learningGround/MCQHomepage/MCQFilterPanel';
import StatsSidebar from "../../components/learningGround/MCQHomepage/MCQStatsSidebar";
import MCQJourneyHeatmap from "../../components/learningGround/MCQHomepage/MCQJourneyHeatmap";

const SECTION_TO_CATEGORIES = {
  "logic-literacy": ["Puzzle", "Aptitude", "Reasoning", "English"],
  "tech-core": ["DSA", "FullStack", "DBMS", "CN", "OS", "OOPS", "SQL"],
  "security-infra": ["CyberSecurity", "DevOps", "Cloud"],
  "advanced-fields": ["AI", "DataScience", "HLD", "LLD", "Testing"]
};

function MCQHomepage() {
  const { user } = useSelector((state) => state.auth);
  const { categoryId } = useParams();

  const [questions, setQuestions] = useState([]);
  const [solvedQuestions, setSolvedQuestions] = useState([]);
  const [searchInput, setSearchInput] = useState("");

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [featuredQuizzes, setFeaturedQuizzes] = useState([]);
  const [totalQuestions, setTotalQuestions] = useState(0);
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
  const solvedCount = questions.filter((q) => q.userStatus === "correct").length;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const todaySolvedQuestions = questions.filter(
    (q) => q.userStatus === "correct" && q.solvedAt && new Date(q.solvedAt) >= startOfDay,
  );

  const [filters, setFilters] = useState({
    difficulty: "all",
    tags: [], 
    exams: [],
    stage: "all", 
    status: "all",
    search: "",
    sort: "all",
  });

  const navigate = useNavigate();

  const fetchQuestions = async (reset = false) => {
    if (loading || (!hasMore && !reset)) return;

    setLoading(true);
    try {
      const activeCategories = filters.categories && filters.categories.length > 0
        ? filters.categories.join(",")
        : (SECTION_TO_CATEGORIES[categoryId] ? SECTION_TO_CATEGORIES[categoryId].join(",") : "");

      const query = new URLSearchParams({
        page: reset ? 1 : page,
        limit: 20,
        ...(activeCategories && { categories: activeCategories }),
        ...(filters.tags && filters.tags.length > 0 && { tags: filters.tags.join(",") }),
        ...(filters.difficulty !== "all" && { difficulty: filters.difficulty }),
        ...(filters.stage !== "all" && { stage: filters.stage }),
        ...(filters.status !== "all" && { status: filters.status }),
        ...(filters.search && { search: filters.search }),
        ...(filters.sort !== "all" && { sort: filters.sort }),
      });

      const { data } = await axiosClient.get(`/mcq/getAllMCQProblem?${query}`);

      // Only inherit stats if they exist in the endpoint payload
      if (data.userStats) setUserStats(data.userStats);
      if (data.activityMap) setActivityMap(data.activityMap);
      if (data.stats) setStats(data.stats);

      const newQuestions = data.questions || [];

      setQuestions((prev) => {
        const map = new Map();
        (reset ? newQuestions : [...prev, ...newQuestions]).forEach((q) => {
          if (q && q._id) map.set(q._id, q);
        });
        return Array.from(map.values());
      });
      
      setHasMore((reset ? 1 : page) < data.totalPages);
      setTotalQuestions(data.totalQuestions || 0);
    } catch (error) {
      console.error("Error fetching MCQ questions:", error);
    } finally {
      setLoading(false);
    }
  };

  // Debounce search filter updates
  useEffect(() => {
    if (searchInput === filters.search) return;

    const delay = setTimeout(() => {
      setPage(1);
      setHasMore(true);
      setQuestions([]);
      setFilters((prev) => ({ ...prev, search: searchInput }));
    }, 500);

    return () => clearTimeout(delay);
  }, [searchInput, filters.search]);

  // Handle local streak metric updates safely matching userStats structure
  useEffect(() => {
  if (!solvedQuestions.length) return;

  // Reading 'q.solvedAt' directly from the root of your history item object
  const dates = [
    ...new Set(solvedQuestions.map((q) => q.solvedAt ? toDateString(q.solvedAt) : null).filter(Boolean)),
  ].sort((a, b) => new Date(a) - new Date(b));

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

  let streak = 0;
  let today = new Date();
  const dateSet = new Set(dates);

  while (dateSet.has(today.toDateString())) {
    streak++;
    today.setDate(today.getDate() - 1);
  }

  setUserStats((prev) => ({
    ...prev,
    currentStreak: streak,
    bestStreak: maxStreak
  }));
}, [solvedQuestions]);

  // Aggregate time frame stats
  useEffect(() => {
  if (!solvedQuestions.length) return;

  const now = new Date();
  const todayStr = toDateString(now);
  const weekStart = new Date();
  weekStart.setDate(now.getDate() - 6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearStart = new Date(now.getFullYear(), 0, 1);

  let today = 0, week = 0, month = 0, year = 0;

  solvedQuestions.forEach((q) => {
    if (!q.solvedAt) return;
    const d = new Date(q.solvedAt);
    if (toDateString(d) === todayStr) today++;
    if (d >= weekStart) week++;
    if (d >= monthStart) month++;
    if (d >= yearStart) year++;
  });

  setStats({ today, week, month, year });
}, [solvedQuestions]);

  // Handle pagination increments
  useEffect(() => {
    if (page === 1) return; 
    fetchQuestions();
  }, [page]);

  // Clear tracking and reload when structural core filter components switch
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    setQuestions([]);
    fetchQuestions(true);
  }, [
    filters.difficulty,
    filters.tags,
    filters.exams,
    filters.stage,
    filters.search,
    filters.sort,
  ]);

  // Fetch verified solved user history on state validation check
  useEffect(() => {
  const fetchSolved = async () => {
    try {
      // Fetching a large page limit so your local streak calculators have the full historical picture
      const { data } = await axiosClient.get("/mcq/getMCQProblemSolvedByUser?page=1&limit=1000");
      
      if (data && data.success && Array.isArray(data.solved)) {
        setSolvedQuestions(data.solved);
      } else {
        setSolvedQuestions([]);
      }
    } catch (err) {
      console.error("Error fetching solved questions:", err);
    }
  };

  if (user && (user._id || user.id)) {
    fetchSolved();
  }
}, [user]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await axiosClient.get("/mcq/getFeaturedMCQProblems");
        setFeaturedQuizzes(data.quizzes || data.problems || []);
      } catch (err) {
        console.error("Error fetching featured quizzes:", err);
      }
    };

    fetchFeatured();
  }, []);

  const observer = useRef();
  const lastQuestionRef = useCallback(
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

  const finalQuestions = questions.filter((question) => {
    const isSolved = question.userStatus === "correct";
    if (filters.status === "solved") return isSolved;
    if (filters.status === "unsolved") return !isSolved;
    return true;
  });

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case "Basic": return "text-gray-500";
      case "Easy": return "text-emerald-500";
      case "Medium": return "text-amber-500";
      case "Hard": return "text-rose-500";
      default: return "text-gray-500";
    }
  };

  const BookModal = ({ onClose }) => {
    const bookRef = useRef();
    const [bookPage, setBookPage] = useState(0);
    const [dragX, setDragX] = useState(0);

    const pages = [
      "📘 MCQ Exam Roadmap", "Welcome", "Stage 1: Fundamental Concepts",
      "Stage 2: Core Knowledge Tests", "Stage 3: Analytical Reasoning",
      "Stage 4: Advanced Scenario Analysis", "Stage 5: Speed & Accuracy Drills",
      "Stage 6: Mock Exam Series", "High-Yield Review", "🎉 Completion",
    ];

    const isCover = bookPage === 0;
    const isEnd = bookPage >= pages.length - 1;
    const allowDrag = isCover || isEnd;

    return (
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.6, opacity: 0 }}
        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
      >
        <div className="relative">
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
              if (info.offset.x > 80) bookRef.current.pageFlip().flipPrev();
              if (info.offset.x < -80) bookRef.current.pageFlip().flipNext();
              setDragX(0);
            }}
            className="relative"
            style={{ perspective: 2000 }}
          >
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
              onFlip={(e) => setBookPage(e.data)}
              className="shadow-2xl"
            >
              {pages.map((content, index) => {
                const isLeft = index % 2 === 0;
                const isMiddle = bookPage !== 0 && bookPage < pages.length - 1;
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
                      borderRadius: isLeft ? "0px 12px 12px 0px" : "12px 0px 0px 12px",
                      boxShadow: isMiddle
                        ? isLeft ? "inset -12px 0 25px rgba(0,0,0,0.2)" : "inset 12px 0 25px rgba(0,0,0,0.2)"
                        : "none",
                    }}
                  >
                    {content}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: isLeft
                          ? "linear-gradient(to right, rgba(0,0,0,0.15), transparent)"
                          : "linear-gradient(to left, rgba(0,0,0,0.15), transparent)",
                        opacity: isMiddle ? 0.6 : 0,
                      }}
                    />
                    <span className="absolute bottom-2 right-3 text-xs text-gray-400">
                      {index + 1}
                    </span>
                  </div>
                );
              })}
            </HTMLFlipBook>

            <button
              onClick={onClose}
              className="absolute -top-5 -right-5 w-11 h-11 rounded-full bg-red-500 text-white flex items-center justify-center shadow-xl hover:bg-red-600 transition"
            >
              ✕
            </button>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-[#fafafa] text-gray-900">
      <Header2 />

      <main className="relative max-w-[1400px] mx-auto px-4 py-6">

        {/* Active MCQ Content */}
        <div className="flex gap-6">

          <div className="flex-1 min-w-0">
            <FilterPanel
              filters={filters}
              setFilters={setFilters}
              searchInput={searchInput}
              setSearchInput={setSearchInput}
              questions={questions}
            />

            <QuestionTable
              finalQuestions={finalQuestions}
              lastQuestionRef={lastQuestionRef}
              getDifficultyColor={getDifficultyColor}
              loading={loading}
            />
          </div>

          <div className="hidden xl:flex flex-col w-72 gap-4 shrink-0">
            <StatsSidebar
              setShowBook={setShowBook}
              featuredQuizzes={featuredQuizzes}
              solvedCount={solvedCount}
              totalQuestions={totalQuestions}
              userStats={userStats}
              todaySolvedQuestions={todaySolvedQuestions}
            />

            <MCQJourneyHeatmap
              activityMap={activityMap}
              stats={stats}
            />
          </div>

        </div>

        {/* Book modal remains functional */}
        {showBook && (
          <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
            <div
              className="absolute inset-0"
              onClick={() => setShowBook(false)}
            />

            <BookModal onClose={() => setShowBook(false)} />
          </div>
        )}

      </main>

      <Footer2 />
    </div>
  );
}

export default MCQHomepage;