/* Reason: Added dynamic element layout height calculation via hooks. The control link now toggles visibility contextually based on container wrapping status across all viewport scales. */
import { useState, useMemo, useRef, useEffect } from "react";
import { useParams } from "react-router";

// Exact schema mapping registry from your backend models
const CATEGORY_TAGS = {
  DSA: ['Basic', 'Arrays', 'Sliding Window & Two Pointer', 'Strings', '2D Arrays(Matrix)', 'Searching & Sorting', 'Backtracking', 'Linked List', 'Double Linked List', 'Stacks', 'Queues', 'Stacks & Queues', 'Recursion', 'Greedy', 'Tree', 'Binary Trees', 'Binary Search Trees(BST)', 'Heaps', 'Hashing', 'Heaps & Hashing', 'Graphs', 'Tries', 'DP', 'Bit Manipulation', 'Segment Trees'],
  Aptitude: ["Time & Work", "Permutation & Combination", "Probability", "Speed & Distance", "Percentages", "Profit & Loss", "Ratios"],
  Reasoning: ["Blood Relations", "Syllogism", "Coding-Decoding", "Seating Arrangement", "Data Sufficiency", "Clocks & Calendars"],
  FullStack: ["React", "Node.js", "Express", "HTML/CSS", "JavaScript", "REST APIs", "State Management", "Hydration", "Event Loop"],
  CyberSecurity: ["Cryptography", "Network Security", "OWASP Top 10", "Penetration Testing", "XSS", "SQL Injection", "IAM"],
  Testing: ["Unit Testing", "Integration Testing", "E2E Testing", "Jest", "Cypress", "TDD", "Mocking"],
  English: ["Grammar", "Vocabulary", "Reading Comprehension", "Synonyms & Antonyms", "Sentence Correction"],
  DBMS: ["Normalization", "Indexing", "ACID Properties", "Transactions", "Concurrency Control", "NoSQL vs SQL"],
  CN: ["OSI Model", "TCP/IP", "HTTP/HTTPS", "DNS", "IP Routing", "Subnetting", "WebSockets"],
  OS: ["Process Management", "Deadlocks", "Memory Management", "Virtual Memory", "CPU Scheduling", "Threads", "System Calls"],
  OOPS: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction", "Interface", "Solid Principles"],
  SQL: ["Joins", "Subqueries", "Aggregations", "Window Functions", "Stored Procedures", "Triggers"],
  Puzzle: ["Logical Puzzles", "Mathematical Puzzles", "Guesstimates", "Grid Puzzles"],
  HLD: ["Scalability", "Load Balancing", "Caching", "Sharding & Replication", "Microservices", "Message Queues", "CAP Theorem"],
  LLD: ["Design Patterns", "Class Design", "Interface Design", "Code Refactoring", "Concurrency Custom Implementations"],
  DevOps: ["CI/CD", "Docker", "Kubernetes", "Nginx", "GitHub Actions", "Monitoring & Logging"],
  Cloud: ["AWS", "Azure", "Serverless", "S3 Storage", "IAM Roles", "Cloud Computing Basics"],
  AI: ["Machine Learning Basics", "Neural Networks", "NLP", "LLMs", "Prompt Engineering", "Deep Learning"],
  DataScience: ["Data Cleaning", "Pandas & NumPy", "Data Visualization", "Statistical Models", "Regression Analysis"]
};

const SECTION_TO_CATEGORIES = {
  "dsa": ["DSA"],
  "logic-literacy": ["Puzzle", "Aptitude", "Reasoning", "English"],
  "web": ["FullStack", "CyberSecurity", "Testing"],
  "cs": ["CN", "OS", "OOPS", "DBMS", "SQL"],
  "system-design": ["HLD", "LLD"],
  "devops": ["DevOps", "Cloud"],
  "ai": ["AI", "DataScience"]
};

export default function MCQFilterPanel({ 
  filters, 
  setFilters, 
  searchInput, 
  setSearchInput, 
  questions = [] 
}) {
  const { categoryId } = useParams();
  const [showTopics, setShowTopics] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  
  const containerRef = useRef(null);

  const availableCategories = useMemo(() => {
    return SECTION_TO_CATEGORIES[categoryId] || Object.keys(CATEGORY_TAGS);
  }, [categoryId]);

  const visibleTopics = useMemo(() => {
    if (filters.categories && filters.categories.length > 0) {
      let combinedTags = [];
      filters.categories.forEach(cat => {
        if (CATEGORY_TAGS[cat]) {
          combinedTags = [...combinedTags, ...CATEGORY_TAGS[cat]];
        }
      });
      return combinedTags;
    }

    let fallbackTags = [];
    availableCategories.forEach(cat => {
      if (CATEGORY_TAGS[cat]) {
        fallbackTags = [...fallbackTags, ...CATEGORY_TAGS[cat]];
      }
    });
    return fallbackTags;
  }, [filters.categories, availableCategories]);

  const counts = useMemo(() => {
    const categoryMap = {};
    const topicMap = {};

    if (Array.isArray(questions)) {
      questions.forEach((q) => {
        if (q.category) {
          categoryMap[q.category] = (categoryMap[q.category] || 0) + 1;
        }
        if (Array.isArray(q.tags)) {
          q.tags.forEach((tag) => {
            topicMap[tag] = (topicMap[tag] || 0) + 1;
          });
        }
      });
    }

    return { categoryMap, topicMap };
  }, [questions]);

  const getCategoryCount = (category) => counts.categoryMap[category] || 0;
  const getTopicCount = (topic) => counts.topicMap[topic] || 0;

  // Track height differences to determine if elements span past two lines (60px)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const checkOverflow = () => {
      // 60px represents the baseline max height for 2 rows of standard items
      const hasOverflow = container.scrollHeight > 60;
      setIsOverflowing(hasOverflow);
    };

    // Run measurement immediately 
    checkOverflow();

    // Re-verify layouts if viewports resize or switch orientations
    const observer = new ResizeObserver(() => checkOverflow());
    observer.observe(container);

    return () => observer.disconnect();
  }, [availableCategories, visibleTopics, showTopics]);

  const toggleCategory = (category) => {
    setFilters((prev) => {
      const activeCats = prev.categories || [];
      const updatedCats = activeCats.includes(category)
        ? activeCats.filter((c) => c !== category)
        : [...activeCats, category];

      const activeTags = prev.tags || [];
      const updatedTags = activeTags.filter(tag => 
        updatedCats.some(cat => CATEGORY_TAGS[cat]?.includes(tag))
      );

      return {
        ...prev,
        categories: updatedCats,
        tags: updatedCats.length === 0 ? [] : updatedTags
      };
    });
  };

  const toggleTopic = (topic) => {
    setFilters((prev) => ({
      ...prev,
      tags: prev.tags?.includes(topic)
        ? prev.tags.filter((t) => t !== topic)
        : [...(prev.tags || []), topic],
    }));
  };

  const clearChips = () => {
    setFilters((prev) => ({
      ...prev,
      categories: [],
      tags: [],
    }));
  };

  return (
    <div className="bg-white p-4 rounded-xl border mb-6 shadow-sm">
      <div className="flex justify-between items-center mb-3">
        <div className="flex bg-gray-100 rounded-lg p-1">
          <span
            onClick={() => setShowTopics(false)}
            className={`cursor-pointer px-3 py-1 text-xs rounded-md font-medium transition-colors ${
              !showTopics ? "bg-blue-500 text-white" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Categories
          </span>

          <span
            onClick={() => setShowTopics(true)}
            className={`cursor-pointer px-3 py-1 text-xs rounded-md font-medium transition-colors ${
              showTopics ? "bg-blue-500 text-white" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Topics
          </span>
        </div>

        <button
          onClick={clearChips}
          className="bg-red-500 text-white px-3 py-1 text-xs rounded-lg cursor-pointer hover:bg-red-600 transition-colors"
        >
          Clear
        </button>
      </div>

      <span className="font-semibold text-sm mb-2 block text-gray-800">
        {showTopics ? "Filter by Target Sub-Topics" : "Filter by Main Categories"}
      </span>

      {/* ✅ Container Ref added here to hook up the height tracking safely */}
      <div
        ref={containerRef}
        className={`flex flex-wrap gap-2 overflow-hidden transition-all duration-300 ${
          showAll ? "max-h-[500px]" : "max-h-[60px]"
        }`}
      >
        {!showTopics
          ? availableCategories.map((category) => (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={`px-3 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                  filters.categories?.includes(category)
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {category} ({getCategoryCount(category)})
              </button>
            ))
          : visibleTopics.map((topic) => (
              <button
                key={topic}
                onClick={() => toggleTopic(topic)}
                className={`px-3 py-1 text-xs rounded-full cursor-pointer transition-colors ${
                  filters.tags?.includes(topic)
                    ? "bg-blue-500 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {topic} ({getTopicCount(topic)})
              </button>
            ))}
      </div>

      {/* ✅ Condition limits button rendering to layout overflow states only */}
      {isOverflowing && (
        <div className="mt-2 flex justify-center">
          <button
            onClick={() => setShowAll((prev) => !prev)}
            className="text-blue-500 text-xs font-medium cursor-pointer hover:text-blue-600"
          >
            {showAll ? "Show less <<" : "Show all >>"}
          </button>
        </div>
      )}

      <div className="flex gap-3 mt-4 pt-4 border-t flex-wrap sm:flex-nowrap">
        <input
          placeholder="Search matching questions..."
          className="bg-gray-100 px-4 py-2 rounded-lg w-full text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          className="cursor-pointer flex-1 px-3 py-2 bg-gray-100 rounded-lg text-sm text-gray-700 border-none focus:outline-none"
          onChange={(e) => setFilters((prev) => ({ ...prev, sort: e.target.value }))}
          value={filters.sort || "all"}
        >
          <option value="all">Sort</option>
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
        </select>

        <select
          className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer text-sm text-gray-700 border-none focus:outline-none"
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
          value={filters.status || "all"}
        >
          <option value="all">Status</option>
          <option value="solved">Solved Only</option>
          <option value="unsolved">Unsolved Only</option>
        </select>

        <select
          className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer text-sm text-gray-700 border-none focus:outline-none"
          onChange={(e) => setFilters((prev) => ({ ...prev, difficulty: e.target.value }))}
          value={filters.difficulty || "all"}
        >
          <option value="all">Difficulty</option>
          <option value="Basic">Basic</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          className="flex-1 px-3 py-2 bg-gray-100 rounded-lg cursor-pointer text-sm text-gray-700 border-none focus:outline-none"
          onChange={(e) => setFilters((prev) => ({ ...prev, stage: e.target.value }))}
          value={filters.stage || "all"}
        >
          <option value="all">Stage</option>
          {[...Array(25)].map((_, i) => (
            <option key={i + 1} value={i + 1}>
              Stage {i + 1}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            setFilters((prev) => ({
              ...prev,
              categories: [],
              tags: [],
              difficulty: "all",
              stage: "all",
              status: "all",
              sort: "all",
              search: "",
            }));
            setSearchInput(""); 
          }}
          className="bg-red-500 text-white px-4 rounded-lg text-sm font-medium cursor-pointer hover:bg-red-600 transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}