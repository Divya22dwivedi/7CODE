import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../../utils/axiosClient';
import { useNavigate, useParams } from 'react-router';

import Header from './Header';
import Footer from './Footer';

// 1. Updated Category-to-Tags Mapping Constants to match Mongoose schema exactly
const CATEGORY_TAGS = {
  DSA: ['Basic', 'Arrays', 'Sliding Window & Two Pointer', 'Strings', '2D Arrays(Matrix)', 'Searching & Sorting', 'Backtracking', 'Linked List', 'Stacks', 'Queues', 'Recursion', 'Greedy', 'Tree', 'Binary Trees', 'Binary Search Trees(BST)', 'Heaps', 'Hashing', 'Graphs', 'Tries', 'DP', 'Bit Manipulation'],
  Aptitude: ["Time & Work", "Permutation & Combination", "Probability", "Speed & Distance", "Percentages", "Profit & Loss", "Ratios"],
  Reasoning: ["Blood Relations", "Syllogism", "Coding-Decoding", "Seating Arrangement", "Data Sufficiency", "Clocks & Calendars"],
  FullStack: ["React", "Node.js", "Express", "HTML/CSS", "JavaScript", "REST APIs", "State Management", "Hydration", "Event Loop"],
  CyberSecurity: ["Cryptography", "Network Security", "OWASP Top 10", "Penetration Testing"],
  Testing: ["Unit Testing", "Integration Testing", "E2E Testing", "Jest", "Cypress"],
  English: ["Grammar", "Vocabulary", "Reading Comprehension"],
  DBMS: ["Normalization", "Indexing", "ACID Properties", "Transactions"],
  CN: ["OSI Model", "TCP/IP", "HTTP/HTTPS", "DNS"],
  OS: ["Process Management", "Deadlocks", "Memory Management", "Virtual Memory"],
  OOPS: ["Inheritance", "Polymorphism", "Encapsulation", "Abstraction", "Solid Principles"],
  SQL: ["Joins", "Subqueries", "Aggregations", "Window Functions"],
  Puzzle: ["Logical Puzzles", "Mathematical Puzzles", "Guesstimates"],
  HLD: ["Scalability", "Load Balancing", "Caching", "Sharding & Replication"],
  LLD: ["Design Patterns", "Class Design", "Interface Design"],
  DevOps: ["CI/CD", "Docker", "Kubernetes", "Nginx"],
  Cloud: ["AWS", "Azure", "Serverless"],
  AI: ["Machine Learning Basics", "Neural Networks", "NLP", "LLMs"],
  DataScience: ["Data Cleaning", "Pandas & NumPy", "Data Visualization"]
};

// 2. Exact Backend Aligning Zod Schema
const mcqSchema = z.object({
  category: z.enum(Object.keys(CATEGORY_TAGS)),
  tags: z.array(z.string()).min(1, "At least one tag is required"),
  question: z.string().min(1, "Question is required"),
  options: z.array(z.string().min(1, "Option text cannot be blank")).length(4, "Exactly 4 options are required"),
  correctAnswer: z.number().min(0).max(3),
  explanation: z.string().optional(),
  difficulty: z.enum(["Basic", "Easy", "Medium", "Hard"]),
  stage: z.number().min(1).max(25),
  points: z.number().min(5).max(40),
  isFeatured: z.boolean().optional()
});

function AdminUpdateMCQ() {
  const { mcqId } = useParams();
  const navigate = useNavigate();
  const [initialLoading, setInitialLoading] = useState(true);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(mcqSchema),
    defaultValues: {
      category: "DSA",
      tags: [],
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0,
      difficulty: "Easy",
      stage: 1,
      points: 5,
      isFeatured: false,
      explanation: ""
    }
  });

  // Watch selected category to dynamically filter available tag checkboxes
  const currentCategory = watch("category");
  const selectedTags = watch("tags") || [];

  // ✅ FETCH EXISTING MCQ DATA PARAMETERS ON MOUNT
  useEffect(() => {
    const fetchMCQDetails = async () => {
      try {
        const res = await axiosClient.get(`/mcq/getMCQProblemByUser/${mcqId}`);
        const mcq = res.data.mcq;

        reset({
          category: mcq.category || "DSA",
          tags: mcq.tags || [],
          question: mcq.question || "",
          options: mcq.options || ["", "", "", ""],
          correctAnswer: mcq.correctAnswer || 0,
          difficulty: mcq.difficulty || "Easy",
          stage: mcq.stage || 1,
          points: mcq.points || 5,
          isFeatured: mcq.isFeatured || false,
          explanation: mcq.explanation || ""
        });
        setInitialLoading(false);
      } catch (err) {
        console.error(err);
        alert("Failed to load matching MCQ problem context variables");
        navigate(-1);
      }
    };

    if (mcqId) fetchMCQDetails();
  }, [mcqId, reset, navigate]);

  // Handle checking/unchecking tags safely in react-hook-form array context
  const handleTagChange = (tag, isChecked) => {
    if (isChecked) {
      setValue("tags", [...selectedTags, tag], { shouldValidate: true });
    } else {
      setValue("tags", selectedTags.filter(t => t !== tag), { shouldValidate: true });
    }
  };

  const onSubmit = async (data) => {
    try {
      await axiosClient.put(`/mcq/update/${mcqId}`, data);
      alert("MCQ Updated Successfully 🎉");
      navigate(-1);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message || "Update request submission failed");
    }
  };

  if (initialLoading) {
    return (
      <div className="flex flex-col min-h-screen justify-between bg-slate-900 text-white">
        <Header />
        <div className="flex justify-center items-center flex-1">
          <div className="text-center space-y-2">
            <span className="loading loading-spinner loading-lg text-purple-400"></span>
            <p className="text-sm text-slate-400 font-medium">Fetching dataset record layout...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto px-6 py-10 max-w-4xl">

          {/* HEADER SECTION */}
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold">Update MCQ Problem</h1>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-sm bg-white/10 border border-white/20 text-white"
            >
              Back
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

            {/* 🔹 BASIC INFO CARD */}
            <div className="card bg-white/10 border border-white/20 p-6 space-y-4">
              <h2 className="text-xl text-purple-300 font-semibold">Basic Info</h2>

              {/* Category Selection Dropdown */}
              <div>
                <label className="label text-sm font-medium">Category</label>
                <select 
                  {...register("category", {
                    onChange: () => setValue("tags", []) // Reset selected tags when category changes
                  })}
                  className="select bg-slate-800 border-white/20 w-full"
                >
                  {Object.keys(CATEGORY_TAGS).map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="text-red-400 text-xs mt-1">{errors.category.message}</p>}
              </div>

              {/* Dynamic Sub-Tags Selector Checkbox Board */}
              <div>
                <label className="label text-sm font-medium text-slate-300">Available Tags for {currentCategory}</label>
                <div className="flex flex-wrap gap-2 p-3 bg-black/20 rounded-lg border border-white/10 max-h-40 overflow-y-auto">
                  {CATEGORY_TAGS[currentCategory]?.map(tag => (
                    <label key={tag} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-md cursor-pointer text-sm transition-colors">
                      <input 
                        type="checkbox"
                        checked={selectedTags.includes(tag)}
                        onChange={(e) => handleTagChange(tag, e.target.checked)}
                        className="checkbox checkbox-xs checkbox-primary"
                      />
                      {tag}
                    </label>
                  ))}
                </div>
                {errors.tags && <p className="text-red-400 text-xs mt-1">{errors.tags.message}</p>}
              </div>

              {/* Question Text Area Input */}
              <div>
                <label className="label text-sm font-medium">Question Text</label>
                <textarea 
                  {...register("question")}
                  placeholder="Enter dynamic code or clear text string details..."
                  className="textarea bg-slate-800 border-white/20 w-full h-28" 
                />
                {errors.question && <p className="text-red-400 text-xs mt-1">{errors.question.message}</p>}
              </div>

              {/* Metadata Control Rows */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label text-sm font-medium">Difficulty</label>
                  <select {...register("difficulty")} className="select bg-slate-800 border-white/20 w-full">
                    {["Basic","Easy","Medium","Hard"].map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label text-sm font-medium">Roadmap Stage</label>
                  <select {...register("stage", { valueAsNumber: true })} className="select bg-slate-800 border-white/20 w-full">
                    {[...Array(25)].map((_, i) => (
                      <option key={i} value={i+1}>Stage {i+1}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="label text-sm font-medium">Gamified Value Weight</label>
                  <select {...register("points", { valueAsNumber: true })} className="select bg-slate-800 border-white/20 w-full">
                    {[5,10,20,30,40].map(p => (
                      <option key={p} value={p}>{p} Points</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* 🔹 OPTIONS AND ANSWER SHEET VALUE SELECTORS */}
            <div className="card bg-white/10 border border-white/20 p-6 space-y-4">
              <h2 className="text-xl text-blue-300 font-semibold">Options Sheet Configuration</h2>

              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i}>
                    <input
                      {...register(`options.${i}`)}
                      placeholder={`Option Variant Index Choice ${i+1}`}
                      className="input bg-slate-800 border-white/20 w-full"
                    />
                    {errors.options?.[i] && (
                      <p className="text-red-400 text-xs mt-1">{errors.options[i].message}</p>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <label className="label text-sm font-medium text-emerald-300">Indicate Correct Answer Option Target</label>
                <select {...register("correctAnswer", { valueAsNumber: true })} className="select bg-slate-800 border-white/20 w-full">
                  {[0,1,2,3].map(i => (
                    <option key={i} value={i}>Option {i+1}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* 🔹 EXTRAS & ANALYTIC FLAGS */}
            <div className="card bg-white/10 border border-white/20 p-6 space-y-4">
              <h2 className="text-xl text-yellow-300 font-semibold">Explanations & Promotion</h2>

              <div>
                <label className="label text-sm font-medium">Solution Explanation</label>
                <textarea 
                  {...register("explanation")}
                  placeholder="Provide deep architectural breakdowns here (Markdown allowed)..."
                  className="textarea bg-slate-800 border-white/20 w-full h-24" 
                />
              </div>

              <div className="form-control">
                <label className="label cursor-pointer justify-start gap-3">
                  <input 
                    type="checkbox" 
                    {...register("isFeatured")} 
                    className="checkbox checkbox-primary" 
                  />
                  <span className="label-text text-white font-medium">Promote as Featured Challenge ⭐</span>
                </label>
              </div>
            </div>

            {/* ACTION FORWARD SUBMIT ACTUATOR BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-none text-white text-lg font-bold"
            >
              {isSubmitting ? "Saving Changes..." : "Update MCQ"}
            </button>

          </form>
        </div>
      </div>

      <Footer />
    </div>
  );
}

export default AdminUpdateMCQ;