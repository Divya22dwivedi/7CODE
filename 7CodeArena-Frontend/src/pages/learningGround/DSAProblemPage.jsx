
import { useState, useEffect, useRef } from "react";
import Editor from "@monaco-editor/react";
import { useParams, useNavigate } from "react-router";
import axiosClient from "../../utils/axiosClient";
import { Helmet } from "react-helmet-async"; // Add this import
import Split from "react-split";
import { ThumbsUp, ThumbsDown, Share2, Copy, Flag, X } from "lucide-react";

import ProblemDescription from "../../components/learningGround/problem/ProblemDescription";
import RightPanel from "../../components/learningGround/problem/RightPanel";


import Header from "../../components/learningGround/Header";
import Footer from "../../components/learningGround/Footer";

const langMap = {
  cpp: "C++",
  java: "Java",
};

const ProblemPage = () => {
  const navigate = useNavigate();

  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState("cpp");
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState("problems");
  const [activeRightTab, setActiveRightTab] = useState("code");
  const [showShare, setShowShare] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [feedback, setFeedback] = useState("");

  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [codeMap, setCodeMap] = useState({
    cpp: "",
    java: "",
  });

  

  const editorRef = useRef(null);
  let { problemId } = useParams();

  const [errorMsg, setErrorMsg] = useState(null); // Add error state

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const response = await axiosClient.get(
          `/problem/problemById/${problemId}`,
        );
        setProblem(response.data);
      } catch (error) {
        console.error(error);
        if (error.response && error.response.status === 403) {
          setErrorMsg(error.response.data.message || "Locked! You must encounter this problem in Battle Arena first to view it.");
        } else {
          setErrorMsg("Failed to load problem. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (activeRightTab === "code" && editorRef.current) {
      setTimeout(() => {
        editorRef.current.layout();
      }, 0);
    }
  }, [activeRightTab]);

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const langData = problem.startCode.find(
        (sc) => sc.language === langMap[selectedLanguage],
      );

      setCodeMap((prev) => ({
        ...prev,
        [selectedLanguage]:
          prev[selectedLanguage] ||
          langData?.initialCode ||
          "// Start coding...",
      }));
    }
  }, [selectedLanguage, problem]);

  useEffect(() => {
    if (!problemId) return;

    const savedCode = localStorage.getItem(
      `code-${problemId}-${selectedLanguage}`,
    );

    if (savedCode) {
      setCodeMap((prev) => ({
        ...prev,
        [selectedLanguage]: savedCode,
      }));
    }
  }, [problemId, selectedLanguage]);

  const code = codeMap[selectedLanguage];

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === "Enter") {
        e.preventDefault();
        handleSubmitCode();
      } else if (e.ctrlKey && e.key === "Enter") {
        e.preventDefault();
        handleRun();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [code, selectedLanguage]);

  useEffect(() => {
    const handleResize = () => {
      if (editorRef.current) {
        editorRef.current.layout();
      }
    };

    window.addEventListener("resize", handleResize);

    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleEditorChange = (value) => {
    const cleanValue = (value || "").replace(/\\n/g, "\n");

    setCodeMap((prev) => {
      const updated = {
        ...prev,
        [selectedLanguage]: cleanValue,
      };

      localStorage.setItem(`code-${problemId}-${selectedLanguage}`, cleanValue);

      return updated;
    });
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;

    setTimeout(() => {
      editor.layout();
    }, 100); // increase from 0 → 100
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    if (running) return;

    setRunning(true);

    // ✅ switch immediately
    setActiveRightTab("testcase");

    // ✅ clear old results
    setRunResult(null);

    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage,
      });

      setRunResult(response.data);
    } catch (error) {
      console.error("Error running code:", error);

      setRunResult({
        success: false,
        error: "Internal server error",
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmitCode = async () => {
    if (submitting) return;

    setSubmitting(true);

    // ✅ switch immediately
    setActiveRightTab("result");

    // ✅ clear old result
    setSubmitResult(null);

    try {
      const response = await axiosClient.post(
        `/submission/submit/${problemId}`,
        {
          code,
          language: selectedLanguage,
        },
      );

      // ✅ set result AFTER response
      setSubmitResult(response.data);
    } catch (error) {
      console.error("Error submitting code:", error);

      setSubmitResult({
        accepted: false,
        error: "Submission Failed",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case "cpp":
        return "cpp";
      case "java":
        return "java";
      default:
        return "cpp";
    }
  };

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

  const buttonNavText =
    "inline-block transition-transform duration-300 group-hover:scale-110 text-base";

  const buttonNavStyle =
  "group relative cursor-pointer font-medium text-gray-800 " +
  "after:absolute after:left-1/2 after:-translate-x-1/2 after:-bottom-1 " +
  "after:h-[2px] after:w-0 " +
  "after:bg-gradient-to-r after:from-blue-500 after:to-pink-500 " +
  "after:transition-all after:duration-300 hover:after:w-15";

  

  const issuesList = [
    "Description or examples are unclear or incorrect",
    "Difficulty is inaccurate",
    "Testcases are missing or incorrect",
    "Runtime is too strict",
    "Edge cases are too frustrating to solve",
    "Other",
  ];

  const toggleIssue = (issue) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((i) => i !== issue) : [...prev, issue],
    );
  };

  const normalize = (str) => (str || "").replace(/\r/g, "").trim();

  const getBadge = (runResult, result) => {
    if (!runResult) {
      return {
        text: "Pending",
        icon: "⏳",
        className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      };
    }

    if (!result) {
      return {
        text: "Not Executed",
        icon: "⚪",
        className: "bg-gray-500/20 text-gray-400 border-gray-500/30",
      };
    }

    // ✅ Always trust backend
    if (result.passed) {
      return {
        text: "Passed",
        icon: "✅",
        className: "bg-green-500/20 text-green-400 border-green-500/30",
      };
    }

    // ⚠️ Compile Error
    if (result.compile_output) {
      return {
        text: "Compile Error",
        icon: "⚠️",
        className: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      };
    }

    // 💥 Runtime Error
    if (result.stderr) {
      return {
        text: "Runtime Error",
        icon: "💥",
        className: "bg-red-600/20 text-red-400 border-red-600/30",
      };
    }

    // ❌ Wrong Answer (fallback)
    return {
      text: "Wrong Answer",
      icon: "❌",
      className: "bg-red-500/20 text-red-400 border-red-500/30",
    };
  };

  const handleLike = async () => {
    try {
      // 🔥 Optimistic UI
      const prev = { ...problem };

      if (problem.isLiked) {
        problem.likes -= 1;
      } else {
        problem.likes += 1;
        if (problem.isDisliked) {
          problem.dislikes -= 1;
        }
      }

      problem.isLiked = !problem.isLiked;
      problem.isDisliked = false;

      setProblem({ ...problem });

      // 🔥 API call
      const res = await axiosClient.post(`/problem/${problem._id}/like`);

      setProblem((p) => ({
        ...p,
        likes: res.data.likes ?? 0,
        dislikes: res.data.dislikes ?? 0,
        isLiked: res.data.isLiked,
        isDisliked: res.data.isDisliked,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDislike = async () => {
    try {
      const prev = { ...problem };

      // 🔥 Optimistic UI
      if (problem.isDisliked) {
        problem.dislikes -= 1;
      } else {
        problem.dislikes += 1;
        if (problem.isLiked) {
          problem.likes -= 1;
        }
      }

      problem.isDisliked = !problem.isDisliked;
      problem.isLiked = false;

      setProblem({ ...problem });

      // 🔥 API call
      const res = await axiosClient.post(`/problem/${problem._id}/dislike`);

      setProblem((p) => ({
        ...p,
        likes: res.data.likes,
        dislikes: res.data.dislikes,
        isLiked: res.data.isLiked,
        isDisliked: res.data.isDisliked,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitReport = async () => {
    try {
      await axiosClient.post("/bug/report", {
        contentType: "problem", // 🔥 important
        contentId: problem._id,
        issues: selectedIssues,
        message: feedback,
      });

      // ✅ reset UI
      setShowReport(false);
      setSelectedIssues([]);
      setFeedback("");
    } catch (err) {
      console.error(err);
    }
  };

  if (loading && !problem) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex flex-col min-h-screen bg-[#fafafa] text-gray-900">
        <Header />
        <div className=" mt-20 mb-20 flex-1 flex flex-col justify-center items-center px-4 text-center">
          <div className="max-w-md p-8 bg-white shadow-xl rounded-2xl border border-gray-100">
            <div className="text-4xl mb-4">🔒</div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Access Restricted</h2>
            <p className="text-gray-600 mb-6">{errorMsg}</p>
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition"
            >
              Go Back
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#fafafa] text-gray-900">
      {/* HEADER */}
      <Header />

      {/* MAIN CONTENT */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        <Split
          className="flex flex-1 min-h-0"
          sizes={[50, 50]}
          minSize={300}
          gutterSize={8}
          onDrag={() => {
            if (editorRef.current) {
              editorRef.current.layout();
            }
          }}
        >
          {/* SEO Metadata Implementation */}
          {problem && (
            <Helmet>
              <title>{`${problem.title} - Solve on 7CodeArena`}</title>
              <meta
                name="description"
                content={`Challenge: ${problem.description.substring(0, 150)}... Tag: ${problem.tags}`}
              />
              <meta property="og:title" content={problem.title} />
              <meta
                property="og:description"
                content={`Difficulty: ${problem.difficulty} | Category: ${problem.tags}`}
              />
              <meta
                property="og:url"
                content={`https://7codearena.com/problem/${problemId}`}
              />
              <link
                rel="canonical"
                href={`https://7codearena.com/problem/${problemId}`}
              />
            </Helmet>
          )}
          {/* Left Panel */}
           <ProblemDescription
    problem={problem}
     problemId={problemId}
    activeLeftTab={activeLeftTab}
    setActiveLeftTab={setActiveLeftTab}
    buttonNavStyle={buttonNavStyle}
    buttonNavText={buttonNavText}
    handleLike={handleLike}
    handleDislike={handleDislike}
    showReport={showReport}
    setShowReport={setShowReport}
    selectedIssues={selectedIssues}
    toggleIssue={toggleIssue}
    feedback={feedback}
    setFeedback={setFeedback}
    handleSubmitReport={handleSubmitReport}
  />

          {/* Right Panel: Tabs and Editor */}
          <RightPanel
    activeRightTab={activeRightTab}
    setActiveRightTab={setActiveRightTab}
    selectedLanguage={selectedLanguage}
    handleLanguageChange={handleLanguageChange}
    code={code}
    handleEditorChange={handleEditorChange}
    handleEditorDidMount={handleEditorDidMount}
    getLanguageForMonaco={getLanguageForMonaco}
    running={running}
    submitting={submitting}
    handleRun={handleRun}
    handleSubmitCode={handleSubmitCode}
    runResult={runResult}
    submitResult={submitResult}
    problem={problem}
    getBadge={getBadge}
  />
        </Split>
      </div>
      {/* FOOTER */}
      <Footer />
    </div>
  );
};

export default ProblemPage;
