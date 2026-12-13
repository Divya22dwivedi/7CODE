import React, { useState, useRef, useEffect } from "react";
import Header2 from "./Header";
import Footer2 from "./Footer";
import { 
  ChevronLeft, 
  ChevronRight, 
  ChevronDown,
  Check, 
  X, 
  ExternalLink, 
  Clock, 
  Video, 
  GraduationCap, 
  ShieldCheck, 
  MessageSquare,
  Sparkles,
  Tag,
  Search,
  SlidersHorizontal
} from "lucide-react";
import axiosClient from "../../utils/axiosClient";
import { Helmet } from "react-helmet-async";

/* ---------------- STARS COMPONENT ---------------- */
const Stars = ({ rating = 0 }) => {
  const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
  const fullStars = Math.floor(safeRating);
  const hasHalf = safeRating % 1 >= 0.5;
  const emptyStars = Math.max(0, 5 - fullStars - (hasHalf ? 1 : 0));

  return (
    <div className="flex items-center gap-1 text-amber-400 text-sm">
      {Array.from({ length: fullStars }).map((_, i) => (
        <span key={`full-${i}`}>★</span>
      ))}
      {hasHalf && <span>★</span>}
      {Array.from({ length: emptyStars }).map((_, i) => (
        <span key={`empty-${i}`} className="text-gray-300">★</span>
      ))}
      <span className="text-gray-500 ml-1 text-xs">({safeRating.toFixed(1)})</span>
    </div>
  );
};

/* ---------------- VALUE DISPLAY HELPERS ---------------- */
const formatHours = (hours, unit = "Hours") => {
  const val = Number(hours);
  return Number.isFinite(val) && val > 0 ? `${val} ${unit}` : "Not specified";
};

const formatLectures = (lectures, unit = "Lectures") => {
  const val = Number(lectures);
  return Number.isFinite(val) && val > 0 ? `${val} ${unit}` : "Not specified";
};

const formatPrice = (course) => {
  if (!course?.isPaid) return "Free";
  const discounted = Number(course.discountedPrice);
  const original = Number(course.originalPrice);
  const activePrice = Number.isFinite(discounted) && discounted > 0 ? discounted : original;
  if (!Number.isFinite(activePrice) || activePrice <= 0) return "Not specified";
  return `${course.currency || "INR"} ${activePrice}`;
};

/* ---------------- WCAG CONTRAST HELPER ---------------- */
const isLightBackground = (color, fallbackIsLight = true) => {
  if (!color || typeof color !== "string") return fallbackIsLight;

  let r, g, b;
  const trimmed = color.trim();

  if (trimmed.startsWith("#")) {
    let hex = trimmed.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .slice(0, 3)
        .split("")
        .map((c) => c + c)
        .join("");
    }
    if (hex.length >= 6) {
      r = parseInt(hex.slice(0, 2), 16);
      g = parseInt(hex.slice(2, 4), 16);
      b = parseInt(hex.slice(4, 6), 16);
    }
  } else if (trimmed.toLowerCase().startsWith("rgb")) {
    const match = trimmed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (match) {
      [, r, g, b] = match.map(Number);
    }
  }

  if ([r, g, b].some((v) => Number.isNaN(v) || v === undefined)) {
    return fallbackIsLight;
  }

  const toLinear = (channel) => {
    const sRGB = channel / 255;
    return sRGB <= 0.03928
      ? sRGB / 12.92
      : Math.pow((sRGB + 0.055) / 1.055, 2.4);
  };

  const luminance =
    0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);

  return luminance > 0.179;
};

/* ---------------- MAIN COURSE PAGE ---------------- */
export default function CoursePage() {
  const [courses, setCourses] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [activeModal, setActiveModal] = useState(null); // { type: 'details' | 'reviews' | 'compare', data: ... }
  const [expandedSections, setExpandedSections] = useState({});
  const [expandedCompareTopics, setExpandedCompareTopics] = useState({});
  const [comparisonData, setComparisonData] = useState([]);
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [priceFilter, setPriceFilter] = useState("all");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [formatFilter, setFormatFilter] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [extraFilters, setExtraFilters] = useState({});

  // Review states
  const [userRating, setUserRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [courseReviews, setCourseReviews] = useState({});
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  // ==========================================
  // Ultra-Robust Theme Synchronization Logic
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

  /* ---------------- FETCH ALL ACTIVE COURSES ---------------- */
  const fetchCourses = async () => {
    try {
      const res = await axiosClient.get("/course/getcourses?limit=100");
      const courseList = res.data?.data || res.data || [];
      setCourses(courseList);
    } catch (err) {
      console.error("Failed to fetch courses:", err);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  /* ---------------- FETCH REVIEWS FOR COURSE ---------------- */
  const fetchReviews = async (courseId) => {
    try {
      const res = await axiosClient.get(`/course/getreviews/${courseId}`);
      const reviews = res.data?.data || res.data || [];
      setCourseReviews((prev) => ({
        ...prev,
        [courseId]: reviews,
      }));
    } catch (err) {
      console.error("Failed to fetch reviews:", err);
    }
  };

  /* ---------------- TOGGLE SECTION ACCORDION ---------------- */
  const toggleSection = (section) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  /* ---------------- COMPARE CHECKBOX SELECTION ---------------- */
  const handleCompare = (course) => {
    if (selectedIds.includes(course._id)) {
      setSelectedIds(selectedIds.filter((id) => id !== course._id));
      return;
    }

    if (selectedIds.length >= 4) {
      alert("You can compare up to 4 courses at a time.");
      return;
    }

    if (selectedIds.length > 0) {
      const firstCourse = courses.find((c) => c._id === selectedIds[0]);
      if (firstCourse && firstCourse.category !== course.category) {
        alert(`You can only compare courses in the same category (${firstCourse.category}).`);
        return;
      }
    }

    setSelectedIds([...selectedIds, course._id]);
  };

  /* ---------------- OPEN COMPARE MODAL ---------------- */
  const openCompareModal = async () => {
    if (selectedIds.length < 2) {
      alert("Select at least 2 courses to compare side-by-side.");
      return;
    }
    try {
      setComparisonLoading(true);
      setExpandedCompareTopics({});
      setActiveModal({ type: "compare" });
      const res = await axiosClient.post("/course/compare", { courseIds: selectedIds });
      setComparisonData(res.data?.data || []);
    } catch (err) {
      console.error("Failed to fetch comparison:", err);
      alert(err.response?.data?.message || "Error comparing courses");
      setActiveModal(null);
    } finally {
      setComparisonLoading(false);
    }
  };

  /* ---------------- SUBMIT USER REVIEW ---------------- */
  const handleSubmitReview = async (courseId) => {
    if (!reviewText.trim()) {
      alert("Please provide a comment for your review.");
      return;
    }

    try {
      setSubmittingReview(true);
      await axiosClient.post("/course/addreviews", {
        courseId,
        rating: userRating,
        comment: reviewText.trim(),
      });

      alert("Review posted successfully!");
      setUserRating(5);
      setReviewText("");
      setShowReviewForm(false);
      await fetchReviews(courseId);
      await fetchCourses(); 
    } catch (err) {
      console.error("Submit review failed:", err);
      alert(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmittingReview(false);
    }
  };

  const query = searchQuery.trim().toLowerCase();
  const priceRangeInvalid = (minPrice !== "" && Number(minPrice) < 0) || (maxPrice !== "" && Number(maxPrice) < 0) || (minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice));
  const hasPriceRange = minPrice !== "" || maxPrice !== "";
  const filteredCourses = courses.filter((course) => {
    const matchesSearch = [course.title, course.instructor?.name, course.category]
      .some((value) => String(value || "").toLowerCase().includes(query));
    const matchesPriceType = priceFilter === "all" || (priceFilter === "paid" ? course.isPaid === true : course.isPaid === false);
    const discount = Number(course.discountedPrice);
    const rawPrice = discount > 0 ? course.discountedPrice : course.originalPrice;
    const price = rawPrice === "" || rawPrice == null ? NaN : Number(rawPrice);
    const matchesRange = priceFilter === "free" || !hasPriceRange || course.isPaid === false || (course.isPaid === true && String(course.currency || "INR").toUpperCase() === "INR" && Number.isFinite(price) && price >= 0 && (minPrice === "" || price >= Number(minPrice)) && (maxPrice === "" || price <= Number(maxPrice)));
    const matchesPrice = matchesPriceType && (priceFilter === "free" || !priceRangeInvalid) && matchesRange;
    const courseLevel = String(course.level || "").trim().toLowerCase();
    const matchesLevel = levelFilter === "all" || courseLevel === levelFilter.toLowerCase() || courseLevel === "all levels";
    const matchesLanguage = languageFilter === "all" || String(course.language || "").split(/\s*[,/+]\s*/).some((language) => language.trim().toLowerCase() === languageFilter.toLowerCase());
    const matchesFormat = formatFilter === "all" || course.format?.trim().toLowerCase() === formatFilter.toLowerCase();
    const matchesRating = ratingFilter === "all" || Number(course.rating) >= Number(ratingFilter);
    const matchesExtras = (!extraFilters.doubt || course.support?.hasDoubtSupport === true) &&
      (!extraFilters.ta || course.support?.hasLiveTaSessions === true) &&
      (!extraFilters.placement || course.careerServices?.placementAssistance === true) &&
      (!extraFilters.interviews || course.careerServices?.hasMockInterviews === true) &&
      (!extraFilters.resume || course.careerServices?.hasResumeReview === true) &&
      (!extraFilters.refund || course.refundPolicy?.hasRefund === true);
    return matchesSearch && matchesPrice && matchesLevel && matchesLanguage && matchesFormat && matchesRating && matchesExtras;
  });
  const availableLanguages = ["Hindi", "English", ...courses.flatMap((course) => String(course.language || "").split(/\s*[,/+]\s*/)).map((language) => language.trim()).filter(Boolean)].filter((language, index, languages) => languages.findIndex((item) => item.toLowerCase() === language.toLowerCase()) === index);
  const categoryOptions = [...new Set(courses.map((course) => course.category).filter(Boolean))];
  const visibleCourses = selectedCategory === null ? filteredCourses : filteredCourses.filter((course) => course.category === selectedCategory);
  const categories = [...new Set(visibleCourses.map((c) => c.category).filter(Boolean))];
  const featuredCourses = visibleCourses.filter((c) => c.featured);
  const isFeaturedExpanded = expandedSections["featured"];
  const displayedFeatured = isFeaturedExpanded ? featuredCourses : featuredCourses.slice(0, 7);

  return (
    <div className={`relative min-h-screen flex flex-col font-sans transition-colors duration-500 ${isDark ? "bg-[#0B1120] text-slate-100" : "bg-slate-50 text-slate-800"}`}>
      {/* SEO Metadata */}
      <Helmet>
        <title>IT & Programming Courses Comparison | 7CodeArena</title>
        <meta
          name="description"
          content="Compare web development, DSA, GenAI, and DevOps courses side-by-side with verified teacher profiles, prices, projects, and genuine student reviews."
        />
        <meta
          name="keywords"
          content="compare coding courses, full stack cohort comparison, DSA bootcamps, IT courses reviews"
        />

        {courses.length > 0 && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              itemListElement: courses.map((course, index) => ({
                "@type": "ListItem",
                position: index + 1,
                item: {
                  "@type": "Course",
                  url: course.links?.officialUrl || `https://7codearena.com/courses/${course._id}`,
                  name: course.title,
                  description: `${course.category} course by ${course.instructor?.name || "Expert"}. ${course.duration?.totalHours || 0} total hours.`,
                  provider: {
                    "@type": "Organization",
                    name: course.instructor?.organization || "7CodeArena",
                    sameAs: "https://7codearena.com",
                  },
                },
              })),
            })}
          </script>
        )}
        <link rel="canonical" href="https://7codearena.com/courses" />
      </Helmet>

      <Header2 />

      <main
        className="flex-grow py-10 transition-colors duration-500"
        style={{
          background: isDark 
          ? `radial-gradient(circle at 50% 5%, rgba(147, 51, 234, 0.15), transparent 45%),
             radial-gradient(circle at 10% 90%, rgba(16, 185, 129, 0.1), transparent 40%),
             radial-gradient(circle at 90% 90%, rgba(59, 130, 246, 0.1), transparent 40%),
             #0B1120`
          : `radial-gradient(circle at 50% 5%, rgba(147, 51, 234, 0.08), transparent 45%),
             radial-gradient(circle at 10% 90%, rgba(16, 185, 129, 0.05), transparent 40%),
             radial-gradient(circle at 90% 90%, rgba(59, 130, 246, 0.05), transparent 40%),
             #f8fafc`
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* HEADER HERO */}
          <div className="text-center max-w-5xl mx-auto mb-12">
            <h1 className={`text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight ${isDark ? "text-slate-50" : "text-[#0b174f]"}`}>
              <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">Find &amp; Compare</span>{" "}
              The Best Tech Courses
            </h1>
            <p className={`mt-3 text-sm sm:text-base transition-colors ${isDark ? "text-slate-300" : "text-slate-500"}`}>
              Transparent side-by-side evaluations of syllabus, instructor credentials, doubt support, project depth, and cost-per-hour.
            </p>
            <form className="mt-6 mx-auto flex max-w-2xl gap-2" onSubmit={(event) => { event.preventDefault(); setSearchQuery(searchText); }}>
              <div className="flex min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-violet-400">
                <Search size={19} className="ml-4 shrink-0 text-slate-500" aria-hidden="true" />
                <input type="search" aria-label="Search courses" placeholder="Search for courses, topics, or instructors..." value={searchText} onChange={(event) => { setSearchText(event.target.value); if (!event.target.value) setSearchQuery(""); }} className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-500" />
                <button type="button" aria-label="Course filters" aria-expanded={showFilters} aria-controls="course-filters" onClick={() => setShowFilters((open) => !open)} className="border-l border-slate-200 px-4 py-3 text-slate-600 hover:text-violet-700">
                  <SlidersHorizontal size={19} aria-hidden="true" />
                </button>
              </div>
              <button type="submit" className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-violet-700">Search</button>
            </form>
            {showFilters && (
              <div id="course-filters" className={`mx-auto mt-3 flex max-w-2xl flex-wrap items-end gap-3 rounded-xl border p-4 text-left text-sm ${isDark ? "border-slate-700 bg-slate-900" : "border-slate-200 bg-white"}`}>
                <label className="flex flex-1 flex-col gap-1">Price<select value={priceFilter} onChange={(event) => setPriceFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900"><option value="all">All prices</option><option value="free">Free</option><option value="paid">Paid</option></select></label>
                {priceFilter !== "free" && <div className="w-full"><div className="flex flex-wrap gap-3"><label className="flex min-w-[130px] flex-1 flex-col gap-1">Min price (₹)<input type="number" min="0" step="any" value={minPrice} onChange={(event) => setMinPrice(event.target.value)} aria-invalid={priceRangeInvalid} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900" placeholder="No minimum" /></label><label className="flex min-w-[130px] flex-1 flex-col gap-1">Max price (₹)<input type="number" min="0" step="any" value={maxPrice} onChange={(event) => setMaxPrice(event.target.value)} aria-invalid={priceRangeInvalid} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900" placeholder="No maximum" /></label></div><p className={`mt-2 text-xs ${isDark ? "text-slate-300" : "text-slate-600"}`}>Range applies to paid INR courses.{priceFilter === "all" ? " Free courses remain visible." : ""}</p>{priceRangeInvalid && <p role="alert" className="mt-1 text-xs text-red-500">Enter non-negative prices and ensure minimum is not greater than maximum.</p>}</div>}
                <label className="flex min-w-[140px] flex-1 flex-col gap-1">Level<select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900"><option value="all">All levels</option>{["Beginner", "Intermediate", "Advanced"].map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
                <label className="flex min-w-[140px] flex-1 flex-col gap-1">Language<select value={languageFilter} onChange={(event) => setLanguageFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900"><option value="all">All languages</option>{availableLanguages.map((language) => <option key={language} value={language}>{language}</option>)}</select></label>
                <label className="flex min-w-[180px] flex-1 flex-col gap-1">Format<select value={formatFilter} onChange={(event) => setFormatFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900"><option value="all">All formats</option>{["Self-Paced (Recorded)", "Live Cohort", "Hybrid (Live + Recorded)", "Bootcamp"].map((format) => <option key={format} value={format}>{format}</option>)}</select></label>
                <label className="flex flex-1 flex-col gap-1">Rating<select value={ratingFilter} onChange={(event) => setRatingFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white p-2 text-slate-900"><option value="all">All ratings</option><option value="4">4 stars &amp; above</option><option value="3">3 stars &amp; above</option></select></label>
                <fieldset className="w-full border-t border-slate-300/30 pt-3"><legend className="font-semibold">Support &amp; community</legend><div className="flex flex-wrap gap-4 mt-2">{[["doubt", "Doubt support"], ["ta", "Live 1:1 TA sessions"]].map(([key, label]) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={!!extraFilters[key]} onChange={(event) => setExtraFilters((previous) => ({ ...previous, [key]: event.target.checked }))} />{label}</label>)}</div></fieldset>
                <fieldset className="w-full border-t border-slate-300/30 pt-3"><legend className="font-semibold">Career services</legend><div className="mt-2 flex flex-wrap gap-4">{[["placement", "Placement assistance"], ["interviews", "Mock interviews"], ["resume", "Resume reviews"]].map(([key, label]) => <label key={key} className="flex items-center gap-2"><input type="checkbox" checked={!!extraFilters[key]} onChange={(event) => setExtraFilters((previous) => ({ ...previous, [key]: event.target.checked }))} />{label}</label>)}</div></fieldset>
                <fieldset className="w-full border-t border-slate-300/30 pt-3"><legend className="font-semibold">Refund policy</legend><label className="mt-2 flex items-center gap-2"><input type="checkbox" checked={!!extraFilters.refund} onChange={(event) => setExtraFilters((previous) => ({ ...previous, refund: event.target.checked }))} />Money-back guarantee</label></fieldset>
                <button type="button" onClick={() => { setPriceFilter("all"); setMinPrice(""); setMaxPrice(""); setLevelFilter("all"); setLanguageFilter("all"); setFormatFilter("all"); setRatingFilter("all"); setExtraFilters({}); }} className="rounded-lg px-3 py-2 font-semibold text-violet-500 hover:underline">Clear filters</button>
              </div>
            )}
          </div>

          {courses.length > 0 && (
            <nav aria-label="Course categories" className="mb-8 flex gap-2 overflow-x-auto pb-2">
              <button type="button" aria-pressed={selectedCategory === null} onClick={() => setSelectedCategory(null)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedCategory === null ? "border-violet-600 bg-violet-600 text-white" : isDark ? "border-slate-600 text-slate-200 hover:border-violet-400" : "border-slate-300 bg-white text-slate-700 hover:border-violet-400"}`}>All Courses ({filteredCourses.length})</button>
              {categoryOptions.map((category) => <button key={category} type="button" aria-pressed={selectedCategory === category} onClick={() => setSelectedCategory(category)} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${selectedCategory === category ? "border-violet-600 bg-violet-600 text-white" : isDark ? "border-slate-600 text-slate-200 hover:border-violet-400" : "border-slate-300 bg-white text-slate-700 hover:border-violet-400"}`}>{category} ({filteredCourses.filter((course) => course.category === category).length})</button>)}
            </nav>
          )}
          {courses.length > 0 && visibleCourses.length === 0 && <p role="status" className="mb-10 text-center text-sm text-slate-500">No courses found. Try a different search, category or filter.</p>}

          {/* FEATURED COURSES */}
          {featuredCourses.length > 0 && (
            <Section
              title="Featured Courses 🔥"
              className="text-2xl"
              courses={displayedFeatured}
              handleCompare={handleCompare}
              setActiveModal={setActiveModal}
              selectedIds={selectedIds}
              isFeaturedSection={true}
              isExpanded={isFeaturedExpanded}
              toggleSection={() => toggleSection("featured")}
              totalCourses={featuredCourses.length}
              fetchReviews={fetchReviews}
              isDark={isDark}
            />
          )}

          {/* CATEGORY SECTIONS */}
          {categories.map((cat) => {
            const allCourses = visibleCourses.filter((c) => c.category === cat);
            const isExpanded = expandedSections[cat];
            const displayed = isExpanded ? allCourses : allCourses.slice(0, 7);

            return (
              <Section
                key={cat}
                title={cat}
                courses={displayed}
                handleCompare={handleCompare}
                setActiveModal={setActiveModal}
                selectedIds={selectedIds}
                isFeaturedSection={false}
                isExpanded={isExpanded}
                toggleSection={() => toggleSection(cat)}
                totalCourses={allCourses.length}
                fetchReviews={fetchReviews}
                isDark={isDark}
              />
            );
          })}
        </div>
      </main>

      {/* FLOATING ACTION COMPARE BAR */}
      {selectedIds.length > 0 && (
        <div className={`fixed bottom-6 right-6 z-40 flex items-center gap-3 border p-2 pl-4 rounded-full shadow-2xl backdrop-blur-md transition-colors ${isDark ? "bg-slate-900 border-purple-500/40" : "bg-white border-purple-200"}`}>
          <span className={`text-xs font-semibold ${isDark ? "text-purple-300" : "text-purple-700"}`}>
            {selectedIds.length}/4 Selected
          </span>
          <button
            onClick={openCompareModal}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-full shadow-lg transition cursor-pointer"
          >
            Compare Now
          </button>
          <button
            onClick={() => setSelectedIds([])}
            className={`p-1 rounded-full text-xs transition-colors ${isDark ? "text-slate-400 hover:text-white hover:bg-slate-800" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"}`}
            title="Clear all"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ---------------- MODALS ---------------- */}
      {activeModal && (
        <div
          onClick={() => {
            if (activeModal.type === "details" || activeModal.type === "compare") {
              setActiveModal(null);
              setShowReviewForm(false);
              setExpandedCompareTopics({});
            }
          }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`border p-6 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative transition-colors ${isDark ? "bg-slate-900 border-white/10 text-slate-100" : "bg-white border-slate-200 text-slate-800"}`}
          >
            <button
              onClick={() => {
                setActiveModal(null);
                setShowReviewForm(false);
                setExpandedCompareTopics({});
              }}
              className={`absolute top-4 right-4 p-1 rounded-lg transition-colors ${isDark ? "text-slate-400 hover:text-white hover:bg-white/10" : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"}`}
            >
              <X size={20} />
            </button>

            {/* DETAILS MODAL */}
            {activeModal.type === "details" && (
              <div className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${isDark ? "bg-purple-500/20 text-purple-300 border-purple-500/30" : "bg-purple-100 text-purple-700 border-purple-200"}`}>
                      {activeModal.data.category}
                    </span>
                    <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${isDark ? "bg-slate-800 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
                      {activeModal.data.level}
                    </span>
                  </div>
                  <h2 className={`text-2xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{activeModal.data.title}</h2>
                  <p className={`text-sm mt-1 font-medium ${isDark ? "text-purple-300" : "text-purple-700"}`}>
                    Instructor: {activeModal.data.instructor?.name}{" "}
                    {activeModal.data.instructor?.organization && `(${activeModal.data.instructor.organization})`}
                  </p>
                </div>

                {/* Quick specs grid */}
                <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl border text-xs transition-colors ${isDark ? "bg-slate-950 border-white/5" : "bg-slate-50 border-slate-200"}`}>
                  <div>
                    <span className="text-slate-500 block">Duration</span>
                    <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                      {activeModal.data.duration?.totalHours || 0} Hours ({activeModal.data.duration?.totalLectures || 0} lectures)
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Format</span>
                    <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>{activeModal.data.format}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Support</span>
                    <span className={`font-semibold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                      {activeModal.data.support?.hasDoubtSupport ? activeModal.data.support.supportChannel : "No direct support"}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Placement Assist</span>
                    <span className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                      {activeModal.data.careerServices?.placementAssistance ? "Included" : "None"}
                    </span>
                  </div>
                </div>

                {/* Topics / Syllabus */}
                <div>
                  <h4 className={`font-bold text-sm uppercase tracking-wider mb-2 ${isDark ? "text-purple-400" : "text-purple-600"}`}>Curriculum Sections</h4>
                  <div className="space-y-2">
                    {activeModal.data.topics?.map((topic, i) => (
                      <div key={i} className={`p-3 rounded-lg border transition-colors ${isDark ? "bg-slate-950/70 border-white/5" : "bg-white border-slate-200"}`}>
                        <p className={`font-semibold text-sm ${isDark ? "text-slate-200" : "text-slate-800"}`}>{topic.title}</p>
                        {topic.subtopics && topic.subtopics.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {topic.subtopics.map((sub, sIdx) => (
                              <span key={sIdx} className={`text-[11px] px-2 py-0.5 rounded transition-colors ${isDark ? "bg-white/5 text-slate-400" : "bg-slate-100 text-slate-600"}`}>
- {sub}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Projects */}
                {activeModal.data.projects?.length > 0 && (
                  <div>
                    <h4 className={`font-bold text-sm uppercase tracking-wider mb-2 ${isDark ? "text-pink-400" : "text-pink-600"}`}>Hands-on Projects</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activeModal.data.projects.map((proj, pIdx) => (
                        <div key={pIdx} className={`p-3 rounded-lg border transition-colors ${isDark ? "bg-slate-950/70 border-white/5" : "bg-white border-slate-200"}`}>
                          <p className={`font-semibold text-sm ${isDark ? "text-slate-200" : "text-slate-800"}`}>{proj.title}</p>
                          {proj.description && <p className="text-xs text-slate-500 mt-1">{proj.description}</p>}
                          {proj.techStack?.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {proj.techStack.map((tech, tIdx) => (
                                <span key={tIdx} className={`text-[10px] px-1.5 py-0.5 rounded transition-colors ${isDark ? "bg-purple-950 text-purple-300" : "bg-purple-100 text-purple-700"}`}>
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Buy Action */}
                <div className={`pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors ${isDark ? "border-white/10" : "border-slate-200"}`}>
                  <div>
                    <span className="text-xs text-slate-500 block">Total Investment</span>
                    <span className={`text-2xl font-extrabold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                      {activeModal.data.isPaid
                        ? `${activeModal.data.currency || "INR"} ${activeModal.data.discountedPrice || activeModal.data.originalPrice}`
                        : "Free"}
                    </span>
                    {activeModal.data.isPaid && activeModal.data.discountedPrice > 0 && (
                      <span className="text-xs text-slate-500 line-through ml-2">
                        {activeModal.data.currency} {activeModal.data.originalPrice}
                      </span>
                    )}
                  </div>
                  <a
                    href={activeModal.data.links?.officialUrl || "#"}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full sm:w-auto bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-8 py-3 rounded-xl flex items-center justify-center gap-2 transition"
                  >
                    <span>Enroll on Official Website</span>
                    <ExternalLink size={16} />
                  </a>
                </div>
              </div>
            )}

            {/* REVIEWS MODAL */}
            {activeModal.type === "reviews" && (
              <div>
                <div className={`flex justify-between items-center mb-4 border-b pb-3 transition-colors ${isDark ? "border-white/10" : "border-slate-200"}`}>
                  <div>
                    <h2 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>{activeModal.data.title}</h2>
                    <p className={`text-xs ${isDark ? "text-purple-400" : "text-purple-600"}`}>Student Reviews & Experiences</p>
                  </div>
                  <button
                    onClick={() => setShowReviewForm(!showReviewForm)}
                    className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                  >
                    {showReviewForm ? "Close Form" : "+ Write a Review"}
                  </button>
                </div>

                {/* Write Review Form */}
                {showReviewForm && (
                  <div className={`p-4 rounded-xl border mb-5 space-y-3 transition-colors ${isDark ? "bg-slate-950 border-purple-500/30" : "bg-purple-50 border-purple-200"}`}>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setUserRating(star)}
                          className={`text-xl cursor-pointer transition ${
                            star <= (hoverRating || userRating) ? "text-amber-400" : "text-slate-400"
                          }`}
                        >
                          ★
                        </span>
                      ))}
                    </div>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your practical experience with this course, instructor explanations, doubt clearing..."
                      className={`w-full border rounded-lg p-2.5 text-xs outline-none transition-colors ${isDark ? "bg-slate-900 border-white/10 text-slate-200 focus:border-purple-500/50" : "bg-white border-slate-300 text-slate-800 focus:border-purple-400"}`}
                      rows={3}
                    />
                    <button
                      disabled={submittingReview}
                      onClick={() => handleSubmitReview(activeModal.data._id)}
                      className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold transition disabled:opacity-50"
                    >
                      {submittingReview ? "Submitting..." : "Submit Review"}
                    </button>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                  {(courseReviews[activeModal.data._id] || []).length === 0 ? (
                    <p className="text-sm text-slate-500 text-center py-8">
                      No reviews posted yet for this course. Be the first one to review!
                    </p>
                  ) : (
                    courseReviews[activeModal.data._id].map((r, i) => (
                      <div key={i} className={`p-3 rounded-xl border space-y-1 transition-colors ${isDark ? "bg-slate-950/80 border-white/5" : "bg-slate-50 border-slate-200"}`}>
                        <div className="flex justify-between items-center text-xs">
                          <span className={`font-semibold ${isDark ? "text-purple-300" : "text-purple-700"}`}>{r.name || r.user?.name || "Student"}</span>
                          <span className="text-amber-400">{"★".repeat(r.rating || 5)}</span>
                        </div>
                        <p className={`text-xs ${isDark ? "text-slate-300" : "text-slate-700"}`}>{r.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* SIDE-BY-SIDE COMPARISON MODAL */}
            {activeModal.type === "compare" && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h2 className={`text-xl font-bold ${isDark ? "text-white" : "text-slate-900"}`}>Side-by-Side Comparison</h2>
                    <p className="text-xs text-slate-500">Comparing selected courses on key parameters</p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedIds([]);
                      setExpandedCompareTopics({});
                      setActiveModal(null);
                    }}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Clear Comparison
                  </button>
                </div>

                {comparisonLoading ? (
                  <div className="py-12 text-center text-sm text-slate-500">Analyzing comparison metrics...</div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className={`w-full text-left text-xs border rounded-lg transition-colors ${isDark ? "border-white/10" : "border-slate-200"}`}>
                      <thead className={isDark ? "bg-slate-950 text-slate-300" : "bg-slate-100 text-slate-700"}>
                        <tr>
                          <th className={`p-3 border-b w-44 ${isDark ? "border-white/10" : "border-slate-200"}`}>Parameters</th>
                          {comparisonData.map((c) => (
                            <th key={c._id} className={`p-3 border-b font-bold min-w-[200px] ${isDark ? "border-white/10 text-slate-100" : "border-slate-200 text-slate-900"}`}>
                              {c.title}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${isDark ? "divide-white/5" : "divide-slate-200"}`}>
                        {/* Instructor */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Instructor / Brand</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              <p className={`font-semibold ${isDark ? "text-purple-300" : "text-purple-700"}`}>{c.instructor?.name}</p>
                              <p className="text-[11px] text-slate-500">{c.instructor?.organization}</p>
                            </td>
                          ))}
                        </tr>

                        {/* Price & Value */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Price & Value</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              <p className={`text-sm font-bold ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                                {formatPrice(c)}
                              </p>
                              {c.pricePerHour > 0 && (
                                <p className="text-[11px] text-slate-500">~₹{c.pricePerHour}/hour</p>
                              )}
                            </td>
                          ))}
                        </tr>

                        {/* Format & Hours */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Format & Duration</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              <p>{c.format}</p>
                              <p className="text-[11px] text-slate-500">
                                {formatHours(c.duration?.totalHours, "hrs")} • {formatLectures(c.duration?.totalLectures, "lectures")}
                              </p>
                            </td>
                          ))}
                        </tr>

                        {/* Doubt Support */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Doubt Support</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              {c.support?.hasDoubtSupport ? (
                                <span className={`font-medium ${isDark ? "text-emerald-400" : "text-emerald-600"}`}>
                                  ✓ Yes ({c.support.supportChannel})
                                  {c.support.hasLiveTaSessions && " + 1:1 TA"}
                                </span>
                              ) : (
                                <span className="text-slate-500">✗ No direct support</span>
                              )}
                            </td>
                          ))}
                        </tr>

                        {/* Career Services */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Placement Assist</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              {c.careerServices?.placementAssistance ? (
                                <span className={`font-medium ${isDark ? "text-pink-400" : "text-pink-600"}`}>✓ Resume & Interviews</span>
                              ) : (
                                <span className="text-slate-500">✗ None</span>
                              )}
                            </td>
                          ))}
                        </tr>

                        {/* Projects Count */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Projects Included</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              <p className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>{c.projects?.length || 0} Projects</p>
                              <p className="text-[10px] text-slate-500 line-clamp-2">
                                {c.projects?.map((p) => p.title).join(", ")}
                              </p>
                            </td>
                          ))}
                        </tr>

                        {/* Curriculum Topics */}
                        <tr>
                          <td className={`p-3 font-semibold align-top ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Curriculum</td>
                          {comparisonData.map((c) => {
                            const fallbackTopics = courses.find((course) => course._id === c._id)?.topics || [];
                            const rawTopics = Array.isArray(c.topics) && c.topics.length > 0
                              ? c.topics
                              : fallbackTopics;
                            const normalizedTopics = rawTopics
                              .map((topic, idx) => {
                                if (typeof topic === "string") {
                                  const matched = fallbackTopics.find((ft) => ft?.title === topic) || fallbackTopics[idx];
                                  return {
                                    title: topic,
                                    subtopics: Array.isArray(matched?.subtopics) ? matched.subtopics.filter(Boolean) : [],
                                  };
                                }
                                const title = topic?.title;
                                if (!title) return null;
                                const directSubs = Array.isArray(topic.subtopics) ? topic.subtopics.filter(Boolean) : [];
                                const matchedFallback = directSubs.length > 0
                                  ? null
                                  : (fallbackTopics.find((ft) => ft?.title === title) || fallbackTopics[idx]);
                                const subtopics = directSubs.length > 0
                                  ? directSubs
                                  : (Array.isArray(matchedFallback?.subtopics) ? matchedFallback.subtopics.filter(Boolean) : []);
                                return { title, subtopics };
                              })
                              .filter(Boolean);

                            return (
                              <td key={c._id} className="p-3 align-top">
                                {normalizedTopics.length > 0 ? (
                                  <div className="space-y-1.5">
                                    <p className={`font-semibold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                                      {normalizedTopics.length} {normalizedTopics.length === 1 ? "Topic" : "Topics"}
                                    </p>
                                    <div className="space-y-1 max-h-60 overflow-y-auto pr-1">
                                      {normalizedTopics.map((topic, idx) => {
                                        const topicKey = `${c._id}-${idx}`;
                                        const hasSubtopics = topic.subtopics.length > 0;
                                        const isTopicOpen = !!expandedCompareTopics[topicKey];

                                        return (
                                          <div
                                            key={idx}
                                            className={`text-[11px] rounded border leading-snug transition-colors ${isDark ? "bg-slate-950/70 border-white/5 text-slate-300" : "bg-slate-50 border-slate-200 text-slate-700"}`}
                                          >
                                            {hasSubtopics ? (
                                              <button
                                                type="button"
                                                aria-expanded={isTopicOpen}
                                                onClick={() =>
                                                  setExpandedCompareTopics((prev) => ({
                                                    ...prev,
                                                    [topicKey]: !prev[topicKey],
                                                  }))
                                                }
                                                className={`w-full flex items-center justify-between gap-1.5 px-2 py-1 text-left cursor-pointer rounded transition-colors ${isDark ? "hover:bg-white/5" : "hover:bg-slate-100/80"}`}
                                              >
                                                <span className="font-medium">{topic.title}</span>
                                                <ChevronDown
                                                  size={13}
                                                  className={`shrink-0 transition-transform duration-200 ${isTopicOpen ? "rotate-180" : ""} ${isDark ? "text-purple-400" : "text-purple-600"}`}
                                                />
                                              </button>
                                            ) : (
                                              <div className="px-2 py-1">{topic.title}</div>
                                            )}

                                            {hasSubtopics && isTopicOpen && (
                                              <div className={`px-2 pb-1.5 pt-1 border-t flex flex-wrap gap-1 ${isDark ? "border-white/5" : "border-slate-200/80"}`}>
                                                {topic.subtopics.map((sub, sIdx) => (
                                                  <span
                                                    key={sIdx}
                                                    className={`text-[10px] px-1.5 py-0.5 rounded ${isDark ? "bg-white/5 text-slate-400" : "bg-white text-slate-600 border border-slate-200"}`}
                                                  >
                                                    - {sub}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                ) : (
                                  <span className="text-slate-500">Not specified</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>

                        {/* Refund Policy */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Refund Policy</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              {c.refundPolicy?.hasRefund ? (
                                <span className={isDark ? "text-emerald-400" : "text-emerald-600"}>{c.refundPolicy.refundDays} Days Guarantee</span>
                              ) : (
                                <span className="text-slate-500">Non-refundable</span>
                              )}
                            </td>
                          ))}
                        </tr>

                        {/* Action Link */}
                        <tr>
                          <td className={`p-3 font-semibold ${isDark ? "text-slate-400 bg-slate-950/40" : "text-slate-700 bg-slate-50"}`}>Official Portal</td>
                          {comparisonData.map((c) => (
                            <td key={c._id} className="p-3">
                              <a
                                href={c.links?.officialUrl || "#"}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                              >
                                <span>Go to Course</span>
                                <ExternalLink size={12} />
                              </a>
                            </td>
                          ))}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Footer2 />
    </div>
  );
}

/* ---------------- HORIZONTAL SECTION ---------------- */
const Section = ({
  title,
  courses,
  handleCompare,
  setActiveModal,
  selectedIds,
  isFeaturedSection,
  isExpanded,
  toggleSection,
  totalCourses,
  className,
  fetchReviews,
  isDark
}) => {
  const scrollRef = useRef();
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    
    setShowLeft(scrollLeft > 10);
    setShowRight(scrollWidth > clientWidth && scrollLeft + clientWidth < scrollWidth - 10);
  };

  useEffect(() => {
    const timer = setTimeout(checkScroll, 100);
    window.addEventListener("resize", checkScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", checkScroll);
    };
  }, [courses, isExpanded]);

  const scroll = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = 320;
    el.scrollBy({ left: dir === "left" ? -scrollAmount : scrollAmount, behavior: "smooth" });
    setTimeout(checkScroll, 300);
  };

  return (
    <section className="mb-12">
      <div className="flex justify-between items-center mb-4">
        <h2 className={`font-bold tracking-wide transition-colors ${className || "text-xl"} ${isDark ? "text-white" : "text-slate-900"}`}>{title}</h2>
        {totalCourses > 4 && (
          <button
            onClick={toggleSection}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${isDark ? "bg-white/10 hover:bg-white/20 border-white/10 text-slate-300 hover:text-white" : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700 hover:text-slate-900"}`}
          >
            {isExpanded ? "Show Carousel" : `Show All (${totalCourses})`}
          </button>
        )}
      </div>

      <div className="relative">
        {!isExpanded && showLeft && (
          <button
            onClick={() => scroll("left")}
            className={`absolute -left-3 top-1/2 -translate-y-1/2 z-20 border shadow-xl p-2.5 rounded-full transition hover:scale-110 cursor-pointer ${isDark ? "bg-slate-900/90 text-white border-white/20 hover:bg-slate-800" : "bg-white/90 text-slate-800 border-slate-200 hover:bg-white"}`}
          >
            <ChevronLeft size={20} />
          </button>
        )}
        {!isExpanded && showRight && (
          <button
            onClick={() => scroll("right")}
            className={`absolute -right-3 top-1/2 -translate-y-1/2 z-20 border shadow-xl p-2.5 rounded-full transition hover:scale-110 cursor-pointer ${isDark ? "bg-slate-900/90 text-white border-white/20 hover:bg-slate-800" : "bg-white/90 text-slate-800 border-slate-200 hover:bg-white"}`}
          >
            <ChevronRight size={20} />
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className={`${
            isExpanded
              ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
              : "flex gap-6 overflow-x-auto scrollbar-hide py-2 px-1"
          }`}
        >
          {courses.map((course) => (
            <div key={course._id} className={isExpanded ? "w-full" : "w-[300px] flex-shrink-0"}>
              <CourseCard
                course={course}
                selectedIds={selectedIds}
                onCompare={handleCompare}
                onDetails={() => setActiveModal({ type: "details", data: course })}
                onReviews={() => {
                  fetchReviews(course._id);
                  setActiveModal({ type: "reviews", data: course });
                }}
                isFeaturedSection={isFeaturedSection}
                isDark={isDark}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------------- COURSE CARD ---------------- */
const CourseCard = ({ course, onCompare, onDetails, onReviews, selectedIds, isFeaturedSection, isDark }) => {
  const isSelected = selectedIds.includes(course._id);
  const bannerBg = course.color || "#6366f1";
  const isLightBanner = isLightBackground(bannerBg, false);

  return (
    <div className={`border rounded-2xl overflow-hidden shadow-lg transition-all flex flex-col justify-between group/card ${isDark ? "bg-slate-900/90 border-white/10 hover:shadow-2xl hover:border-purple-500/40" : "bg-white border-slate-200 hover:shadow-xl hover:border-purple-400/50"}`}>
      <div>
        {/* Banner Area */}
        <div
          className="h-36 p-4 relative flex flex-col justify-between"
          style={{ backgroundColor: bannerBg }}
        >
          <div className="flex justify-between items-start gap-1">
            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border backdrop-blur-sm ${isLightBanner ? "bg-white/85 text-slate-900 border-black/15" : "bg-black/45 text-white border-white/20"}`}>
              {course.category}
            </span>
            {isFeaturedSection && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400 text-black shadow">
                ★ Featured
              </span>
            )}
          </div>

          <div>
            <h3
              onClick={onDetails}
              className={`text-base font-bold line-clamp-2 cursor-pointer transition ${isLightBanner ? "text-slate-950 hover:text-slate-700" : "text-white hover:text-white/80"}`}
            >
              {course.title}
            </h3>
            <p className={`text-xs mt-1 ${isLightBanner ? "text-slate-800" : "text-white/85"}`}>
              By <span className={`font-semibold ${isLightBanner ? "text-slate-950" : "text-white"}`}>{course.instructor?.name}</span>
            </p>
          </div>

          {/* Quick Hover Controls */}
          <div className="absolute inset-x-3 bottom-3 flex justify-between gap-2 opacity-0 group-hover/card:opacity-100 transition duration-200">
            <button
              onClick={onReviews}
              className={`flex-1 rounded-lg py-1.5 text-xs font-semibold backdrop-blur-md shadow border transition-colors ${isDark ? "bg-slate-950/90 hover:bg-slate-950 text-white border-white/10" : "bg-white/90 hover:bg-white text-slate-800 border-slate-200"}`}
            >
              Reviews
            </button>
            <button
              onClick={onDetails}
              className="flex-1 bg-purple-600 hover:bg-purple-500 text-white rounded-lg py-1.5 text-xs font-semibold shadow"
            >
              Details
            </button>
          </div>
        </div>

        {/* Content Specs */}
        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock size={13} className="text-slate-400 shrink-0" />
              {formatHours(course.duration?.totalHours)}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Video size={13} className="text-slate-400 shrink-0" />
              {formatLectures(course.duration?.totalLectures)}
            </span>
            <span>•</span>
            <span>{course.level}</span>
          </div>

          {/* Price & Rating Row */}
          <div className={`flex items-center justify-between pt-1 border-t ${isDark ? "border-white/5" : "border-slate-100"}`}>
            <div>
              <p className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                {formatPrice(course)}
              </p>
              {course.isPaid && Number(course.discountedPrice) > 0 && Number(course.originalPrice) > Number(course.discountedPrice) && (
                <p className="text-[10px] text-slate-500 line-through">
                  {course.currency} {course.originalPrice}
                </p>
              )}
            </div>

            <div className="text-right">
              <Stars rating={course.rating} />
              <span className="text-[10px] text-slate-500">{course.numReviews || 0} reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Compare & Outbound Action Bar */}
      <div className="p-4 pt-0 space-y-2">
        <button
          onClick={() => onCompare(course)}
          className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer border 
          ${isSelected 
            ? (isDark ? "bg-rose-500/20 text-rose-300 border-rose-500/30 hover:bg-rose-500/30" : "bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100") 
            : (isDark ? "bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white" : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900")
          }`}
        >
          {isSelected ? (
            <>
              <Check size={14} /> Added to Compare
            </>
          ) : (
            "+ Add to Compare"
          )}
        </button>

        {course.links?.officialUrl && (
          <a
            href={course.links.officialUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-md transition"
          >
            <span>View Course</span>
            <ExternalLink size={13} />
          </a>
        )}
      </div>
    </div>
  );
};