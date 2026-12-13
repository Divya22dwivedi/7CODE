import { useState, useMemo } from 'react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from './Header';
import Footer from './Footer';

// ─── CONDITIONAL ZOD SCHEMA ──────────────────────────────────────────────────
const problemSchema = z.object({
  problemNumber: z.number().optional(),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['Basic', 'Easy', 'Medium', 'Hard']),
  tags: z.array(z.string()).min(1, 'At least one tag is required'),
  companies: z.array(z.string()).optional(),
  stage: z.number().min(1).max(25),
  points: z.number().min(10).max(40),

  // Battle Arena Controls
  isBattleReady: z.boolean().default(true),
  battleTimeAllocation: z.number().min(60, 'Minimum 60 seconds'),
  allowedLanguages: z.array(z.string()).min(1, 'Select at least one language'),

  // Execution Limits
  timeLimit: z.number().min(100).max(10000),
  memoryLimit: z.number().min(16).max(1024),

  // Judge Configuration
  judgeConfig: z.object({
    comparator: z.enum(['exact', 'token', 'float', 'custom_checker']),
    floatPrecision: z.number().optional()
  }),

  // Test Case Weighting
  testCasesWeight: z.object({
    visibleTestWeight: z.number().min(0).max(100),
    hiddenTestWeight: z.number().min(0).max(100)
  }),

  status: z.enum(['draft', 'in_review', 'published', 'archived']),
  isFeatured: z.boolean().optional(),
  largeTestCasesUrl: z.string().url().optional().or(z.literal('')),

  why: z.object({
    description: z.string().optional()
  }).optional(),

  hints: z.array(z.string()).optional(),
  interviewRelevance: z.string().optional(),
  similarProblems: z.array(z.string()).optional(),
  constraints: z.string().optional(),

  timeComplexity: z.enum([
    'O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'
  ]).optional().or(z.literal('')),

  spaceComplexity: z.enum([
    'O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)', 'O(n!)'
  ]).optional().or(z.literal('')),

  visibleTestCases: z.array(
    z.object({
      input: z.string(),
      output: z.string(),
      explanation: z.string().optional()
    })
  ).default([]),

  hiddenTestCases: z.array(
    z.object({
      input: z.string(),
      output: z.string()
    })
  ).default([]),

  startCode: z.array(
    z.object({
      language: z.string(),
      initialCode: z.string().default('')
    })
  ).default([]),

  driverCode: z.array(
    z.object({
      language: z.string(),
      prefixCode: z.string().optional(),
      suffixCode: z.string().optional()
    })
  ).optional(),

  referenceSolution: z.array(
    z.object({
      language: z.string(),
      completeCode: z.string().default('')
    })
  ).default([])
}).superRefine((data, ctx) => {
  // 🔥 Strict Judge0 requirement only when published
  if (data.status === 'published') {
    if (!data.visibleTestCases || data.visibleTestCases.length === 0 || !data.visibleTestCases[0].input || !data.visibleTestCases[0].output) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['visibleTestCases'],
        message: 'At least one valid visible test case is required to publish.'
      });
    }

    if (!data.hiddenTestCases || data.hiddenTestCases.length === 0 || !data.hiddenTestCases[0].input || !data.hiddenTestCases[0].output) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['hiddenTestCases'],
        message: 'At least one valid hidden test case is required to publish.'
      });
    }

    if (!data.referenceSolution || data.referenceSolution.length === 0 || !data.referenceSolution.some(s => s.completeCode?.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['referenceSolution'],
        message: 'Reference solution is required to validate against Judge0.'
      });
    }
  }
});

const TAG_OPTIONS = [
  'Basic', 'Arrays', 'Sliding Window & Two Pointer', 'Strings', '2D Arrays(Matrix)',
  'Searching & Sorting', 'Backtracking', 'Linked List', 'Double Linked List',
  'Stacks', 'Queues', 'Stacks & Queues', 'Recursion', 'Greedy', 'Tree',
  'Binary Trees', 'Binary Search Trees(BST)', 'Heaps', 'Hashing',
  'Heaps & Hashing', 'Graphs', 'Tries', 'DP', 'Bit Manipulation', 'Segment Trees'
];

const COMPANY_OPTIONS = [
  'Accenture', 'Adobe', 'Amazon', 'Apple', 'Atlassian', 'Bloomberg', 'Cisco',
  'Flipkart', 'Goldman Sachs', 'Google', 'IBM', 'Intuit', 'JPMorgan Chase',
  'LinkedIn', 'Meta', 'Microsoft', 'Netflix', 'Nvidia', 'Oracle', 'PayPal',
  'Salesforce', 'Stripe', 'Uber', 'Walmart Labs'
];

// ─── REUSABLE BADGE MULTI-SELECT PICKER ──────────────────────────────────────
const MultiSelectPicker = ({ label, options, selected = [], onChange, placeholder, badgeColor = 'bg-purple-600/30 text-purple-200 border-purple-400/40' }) => {
  const [search, setSearch] = useState('');

  const filteredOptions = useMemo(() => {
    return options.filter((opt) =>
      opt.toLowerCase().includes(search.toLowerCase().trim())
    );
  }, [options, search]);

  const toggleOption = (opt) => {
    if (selected.includes(opt)) {
      onChange(selected.filter((item) => item !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
          {label} ({selected.length} selected)
        </label>
        {selected.length > 0 && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="text-[11px] text-red-400 hover:text-red-300 underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="min-h-[42px] p-2 bg-slate-900/80 border border-white/10 rounded-xl flex flex-wrap gap-1.5 items-center">
        {selected.length === 0 ? (
          <span className="text-xs text-slate-500 italic pl-1">No items selected yet...</span>
        ) : (
          selected.map((item) => (
            <span
              key={item}
              className={`badge badge-sm border px-2.5 py-3 gap-1.5 font-medium rounded-lg text-xs ${badgeColor}`}
            >
              {item}
              <button
                type="button"
                onClick={() => toggleOption(item)}
                className="hover:text-white font-bold ml-1"
              >
                ✕
              </button>
            </span>
          ))
        )}
      </div>

      <input
        type="text"
        placeholder={placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input input-sm bg-white/5 border-white/10 text-white w-full placeholder-slate-500 text-xs rounded-lg"
      />

      <div className="max-h-36 overflow-y-auto bg-slate-900/90 border border-white/10 rounded-xl p-2 flex flex-wrap gap-1.5">
        {filteredOptions.length === 0 ? (
          <span className="text-xs text-slate-500 py-2 px-1">No matching options</span>
        ) : (
          filteredOptions.map((opt) => {
            const isSelected = selected.includes(opt);
            return (
              <button
                type="button"
                key={opt}
                onClick={() => toggleOption(opt)}
                className={`text-xs px-2.5 py-1 rounded-md border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-purple-600 border-purple-500 text-white font-semibold shadow-md'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/15'
                }`}
              >
                {isSelected ? '✓ ' : '+ '}
                {opt}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};

function AdminCreateProblem() {
  const navigate = useNavigate();

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      problemNumber: undefined,
      title: '',
      description: '',
      difficulty: 'Easy',
      tags: ['Arrays'],
      companies: [],
      stage: 1,
      points: 10,
      isBattleReady: true,
      battleTimeAllocation: 900,
      allowedLanguages: ['cpp', 'java', 'python', 'javascript'],
      timeLimit: 1000,
      memoryLimit: 256,
      judgeConfig: {
        comparator: 'exact',
        floatPrecision: 0.000001
      },
      testCasesWeight: {
        visibleTestWeight: 20,
        hiddenTestWeight: 80
      },
      status: 'draft', // Default set to draft so user is not forced into judge0 right away
      isFeatured: false,
      largeTestCasesUrl: '',
      why: { description: '' },
      hints: [''],
      interviewRelevance: '',
      similarProblems: [''],
      constraints: '',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      startCode: [
        { language: 'C++', initialCode: 'int solution() {\n    // Write code here\n}' },
        { language: 'Java', initialCode: 'class Solution {\n    public int solve() {\n        // Write code here\n    }\n}' }
      ],
      driverCode: [
        { language: 'C++', prefixCode: '#include <iostream>\nusing namespace std;', suffixCode: 'int main() { cout << solution(); return 0; }' },
        { language: 'Java', prefixCode: 'import java.util.*;', suffixCode: 'public class Main { public static void main(String[] args) { System.out.println(new Solution().solve()); } }' }
      ],
      referenceSolution: [
        { language: 'C++', completeCode: '#include <iostream>\nusing namespace std;\nint solution() {\n    return 0;\n}' },
        { language: 'Java', completeCode: 'import java.util.*;\nclass Solution {\n    public int solve() {\n        return 0;\n    }\n}' }
      ]
    }
  });

  const selectedComparator = watch('judgeConfig.comparator');
  const selectedStatus = watch('status');

  const { fields: visibleFields, append: appendVisible, remove: removeVisible } =
    useFieldArray({ control, name: 'visibleTestCases' });

  const { fields: hiddenFields, append: appendHidden, remove: removeHidden } =
    useFieldArray({ control, name: 'hiddenTestCases' });

  const { fields: hintFields, append: appendHint, remove: removeHint } =
    useFieldArray({ control, name: 'hints' });

  const { fields: similarFields, append: appendSimilar, remove: removeSimilar } =
    useFieldArray({ control, name: 'similarProblems' });

  const { fields: startCodeFields } =
    useFieldArray({ control, name: 'startCode' });

  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        problemNumber: data.problemNumber ? Number(data.problemNumber) : undefined,
        hints: (data.hints || []).filter((h) => h && h.trim() !== ''),
        similarProblems: (data.similarProblems || []).filter((p) => p && p.trim() !== ''),
        largeTestCasesUrl: data.largeTestCasesUrl?.trim() || null
      };

      const res = await axiosClient.post('/problem/create', payload);
      alert(res.data?.message || 'Problem saved successfully!');
      navigate(-1);
    } catch (error) {
      alert(`Submission Error: ${error.response?.data?.message || error.message}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 py-10">
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
                Create Arena Problem
              </h1>
              <p className="text-slate-400 text-sm mt-1">Configure judge specifications, battle constraints, and starter templates</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="btn btn-sm bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* 1. BASIC INFORMATION */}
            <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-semibold text-purple-300">Problem Core Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="md:col-span-1">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Problem # (Optional)</label>
                  <input
                    type="number"
                    {...register('problemNumber', { valueAsNumber: true })}
                    placeholder="Auto-assigned"
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Title</label>
                  <input
                    {...register('title')}
                    placeholder="e.g. Reverse Nodes in K-Group"
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                  {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Description (Markdown Supported)</label>
                <textarea
                  {...register('description')}
                  rows={6}
                  placeholder="Problem statement, inputs, outputs, and requirements..."
                  className="textarea bg-white/10 border-white/15 text-white w-full leading-relaxed"
                />
                {errors.description && <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Difficulty</label>
                  <select {...register('difficulty')} className="select bg-slate-800 border-white/15 text-white w-full">
                    {['Basic', 'Easy', 'Medium', 'Hard'].map((d) => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Stage (1-25)</label>
                  <select {...register('stage', { valueAsNumber: true })} className="select bg-slate-800 border-white/15 text-white w-full">
                    {[...Array(25)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>Stage {i + 1}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Points</label>
                  <select {...register('points', { valueAsNumber: true })} className="select bg-slate-800 border-white/15 text-white w-full">
                    {[10, 20, 30, 40].map((pt) => (
                      <option key={pt} value={pt}>{pt} Pts</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Publication Status</label>
                  <select
                    {...register('status')}
                    className={`select border-white/15 text-white w-full font-semibold ${
                      selectedStatus === 'published'
                        ? 'bg-emerald-900/60 text-emerald-200 border-emerald-500/50'
                        : selectedStatus === 'in_review'
                        ? 'bg-amber-900/60 text-amber-200 border-amber-500/50'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    <option value="draft">DRAFT (Skip Judge0)</option>
                    <option value="in_review">IN REVIEW (Skip Judge0)</option>
                    <option value="published">PUBLISHED (Validate Judge0)</option>
                    <option value="archived">ARCHIVED</option>
                  </select>
                </div>
              </div>

              {/* CHIP/BADGE MULTI-SELECT PICKERS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10 mt-4">
                <div>
                  <Controller
                    control={control}
                    name="tags"
                    render={({ field }) => (
                      <MultiSelectPicker
                        label="Topic Tags"
                        options={TAG_OPTIONS}
                        selected={field.value || []}
                        onChange={field.onChange}
                        placeholder="Search tags (e.g. DP, Sliding Window)..."
                        badgeColor="bg-purple-600/30 text-purple-200 border-purple-400/40"
                      />
                    )}
                  />
                  {errors.tags && <p className="text-red-400 text-xs mt-1">{errors.tags.message}</p>}
                </div>

                <div>
                  <Controller
                    control={control}
                    name="companies"
                    render={({ field }) => (
                      <MultiSelectPicker
                        label="Target Companies"
                        options={COMPANY_OPTIONS}
                        selected={field.value || []}
                        onChange={field.onChange}
                        placeholder="Search companies (e.g. Google, Amazon)..."
                        badgeColor="bg-blue-600/30 text-blue-200 border-blue-400/40"
                      />
                    )}
                  />
                  {errors.companies && <p className="text-red-400 text-xs mt-1">{errors.companies.message}</p>}
                </div>
              </div>
            </section>

            {/* 2. BATTLE ARENA & EXECUTION ENGINE */}
            <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-semibold text-yellow-300">Arena & Sandbox Execution Settings</h2>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Time Limit (ms)</label>
                  <input
                    type="number"
                    {...register('timeLimit', { valueAsNumber: true })}
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Memory Limit (MB)</label>
                  <input
                    type="number"
                    {...register('memoryLimit', { valueAsNumber: true })}
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Battle Duration (Seconds)</label>
                  <input
                    type="number"
                    {...register('battleTimeAllocation', { valueAsNumber: true })}
                    placeholder="900"
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Evaluation Mode</label>
                  <select {...register('judgeConfig.comparator')} className="select bg-slate-800 border-white/15 text-white w-full">
                    <option value="exact">Exact String</option>
                    <option value="token">Tokenized Match</option>
                    <option value="float">Float Precision</option>
                    <option value="custom_checker">Custom Checker Code</option>
                  </select>
                </div>
              </div>

              {selectedComparator === 'float' && (
                <div className="w-1/3">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Float Precision</label>
                  <input
                    type="number"
                    step="0.000001"
                    {...register('judgeConfig.floatPrecision', { valueAsNumber: true })}
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Visible Test Weight (%)</label>
                  <input
                    type="number"
                    {...register('testCasesWeight.visibleTestWeight', { valueAsNumber: true })}
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Hidden Test Weight (%)</label>
                  <input
                    type="number"
                    {...register('testCasesWeight.hiddenTestWeight', { valueAsNumber: true })}
                    className="input bg-white/10 border-white/15 text-white w-full"
                  />
                </div>
              </div>

              <div className="flex gap-6 pt-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" {...register('isBattleReady')} className="checkbox checkbox-primary" />
                  <span className="text-sm">⚔️ Ready for Matchmaking Pool</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" {...register('isFeatured')} className="checkbox checkbox-warning" />
                  <span className="text-sm">⭐ Pin to Featured</span>
                </label>
              </div>
            </section>

            {/* 3. TEST CASES CONFIGURATION */}
            <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-blue-300">Test Cases Suite</h2>
                {selectedStatus !== 'published' && (
                  <span className="badge badge-sm bg-amber-500/20 text-amber-300 border-amber-500/30">
                    Optional in Draft / Review
                  </span>
                )}
              </div>

              {errors.visibleTestCases && <p className="text-red-400 text-xs">{errors.visibleTestCases.message}</p>}
              {errors.hiddenTestCases && <p className="text-red-400 text-xs">{errors.hiddenTestCases.message}</p>}

              <div className="grid md:grid-cols-2 gap-6">
                {/* Visible Test Cases */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-semibold text-slate-300">Visible Test Cases</h3>
                    <button
                      type="button"
                      onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                      className="btn btn-xs bg-blue-600 hover:bg-blue-500 text-white border-none"
                    >
                      + Add Visible
                    </button>
                  </div>

                  {visibleFields.map((field, idx) => (
                    <div key={field.id} className="relative bg-slate-900/60 border border-white/10 rounded-xl p-4 mb-3 space-y-2">
                      {visibleFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeVisible(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                          ✕
                        </button>
                      )}
                      <input {...register(`visibleTestCases.${idx}.input`)} placeholder="Input" className="input input-sm bg-white/5 border-white/10 text-white w-full font-mono text-xs" />
                      <input {...register(`visibleTestCases.${idx}.output`)} placeholder="Expected Output" className="input input-sm bg-white/5 border-white/10 text-white w-full font-mono text-xs" />
                      <textarea {...register(`visibleTestCases.${idx}.explanation`)} rows={2} placeholder="Explanation" className="textarea textarea-sm bg-white/5 border-white/10 text-white w-full text-xs" />
                    </div>
                  ))}
                </div>

                {/* Hidden Test Cases */}
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-sm font-semibold text-slate-300">Hidden Test Cases (Validation)</h3>
                    <button
                      type="button"
                      onClick={() => appendHidden({ input: '', output: '' })}
                      className="btn btn-xs bg-pink-600 hover:bg-pink-500 text-white border-none"
                    >
                      + Add Hidden
                    </button>
                  </div>

                  {hiddenFields.map((field, idx) => (
                    <div key={field.id} className="relative bg-slate-900/60 border border-white/10 rounded-xl p-4 mb-3 space-y-2">
                      {hiddenFields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeHidden(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                        >
                          ✕
                        </button>
                      )}
                      <input {...register(`hiddenTestCases.${idx}.input`)} placeholder="Input" className="input input-sm bg-white/5 border-white/10 text-white w-full font-mono text-xs" />
                      <input {...register(`hiddenTestCases.${idx}.output`)} placeholder="Expected Output" className="input input-sm bg-white/5 border-white/10 text-white w-full font-mono text-xs" />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Large Test Suite Cloud URL (Optional)</label>
                <input
                  {...register('largeTestCasesUrl')}
                  placeholder="https://bucket.s3.amazonaws.com/testcases/problem_101.json"
                  className="input bg-white/10 border-white/15 text-white w-full text-sm"
                />
              </div>
            </section>

            {/* 4. CODE SETUP: STARTER, DRIVER & REFERENCE CODE */}
            <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-emerald-300">Code Architecture & Sandboxing</h2>
                <p className="text-xs text-slate-400">Driver code wraps around user solution during judge compilation</p>
                {errors.referenceSolution && <p className="text-red-400 text-xs mt-1">{errors.referenceSolution.message}</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {startCodeFields.map((field, idx) => (
                  <div key={field.id} className="bg-slate-900/60 border border-white/10 rounded-xl p-5 space-y-3">
                    <span className="badge badge-primary text-xs font-bold">{field.language}</span>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Prefix Boilerplate (Imports & Structs)</label>
                      <textarea
                        {...register(`driverCode.${idx}.prefixCode`)}
                        rows={2}
                        className="textarea bg-white/5 border-white/10 text-white w-full font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Starter Template (Shown to User)</label>
                      <textarea
                        {...register(`startCode.${idx}.initialCode`)}
                        rows={5}
                        className="textarea bg-white/5 border-white/10 text-white w-full font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">Suffix Boilerplate (Main & Stdin Runner)</label>
                      <textarea
                        {...register(`driverCode.${idx}.suffixCode`)}
                        rows={2}
                        className="textarea bg-white/5 border-white/10 text-white w-full font-mono text-xs"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 block mb-1">
                        Judge0 Reference Solution {selectedStatus === 'published' ? '(Required)' : '(Optional for Draft)'}
                      </label>
                      <textarea
                        {...register(`referenceSolution.${idx}.completeCode`)}
                        rows={6}
                        className="textarea bg-emerald-950/30 border-emerald-500/20 text-emerald-200 w-full font-mono text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 5. METADATA & PEDAGOGY */}
            <section className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h2 className="text-xl font-semibold text-pink-300">Pedagogical Metadata & Hints</h2>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Constraints</label>
                  <textarea
                    {...register('constraints')}
                    rows={4}
                    placeholder="1 <= nums.length <= 10^5"
                    className="textarea bg-white/10 border-white/15 text-white w-full font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Target Time Complexity</label>
                  <select {...register('timeComplexity')} className="select bg-slate-800 border-white/15 text-white w-full">
                    {['O(1)', 'O(log n)', 'O(√n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n!)'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Target Space Complexity</label>
                  <select {...register('spaceComplexity')} className="select bg-slate-800 border-white/15 text-white w-full">
                    {['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)', 'O(n!)'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Why solve this? (Learning Value)</label>
                <textarea
                  {...register('why.description')}
                  rows={2}
                  placeholder="Explains foundational monotonic stack patterns..."
                  className="textarea bg-white/10 border-white/15 text-white w-full text-sm"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">Interview Relevance</label>
                <input
                  {...register('interviewRelevance')}
                  placeholder="Frequently tested in Google L4 and Amazon SDE II rounds"
                  className="input bg-white/10 border-white/15 text-white w-full text-sm"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Progressive Hints</label>
                  <button type="button" onClick={() => appendHint('')} className="btn btn-xs bg-white/10 text-white border-white/20">
                    + Add Hint
                  </button>
                </div>
                {hintFields.map((field, idx) => (
                  <div key={field.id} className="flex gap-2 mb-2">
                    <input
                      {...register(`hints.${idx}`)}
                      placeholder={`Hint #${idx + 1}`}
                      className="input input-sm bg-white/10 border-white/15 text-white w-full"
                    />
                    {hintFields.length > 1 && (
                      <button type="button" onClick={() => removeHint(idx)} className="text-red-400 px-2">✕</button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Similar Problem IDs</label>
                  <button type="button" onClick={() => appendSimilar('')} className="btn btn-xs bg-white/10 text-white border-white/20">
                    + Add Similar ID
                  </button>
                </div>
                {similarFields.map((field, idx) => (
                  <div key={field.id} className="flex gap-2 mb-2">
                    <input
                      {...register(`similarProblems.${idx}`)}
                      placeholder="MongoDB ObjectId (e.g. 64d7...)"
                      className="input input-sm bg-white/10 border-white/15 text-white w-full font-mono text-xs"
                    />
                    {similarFields.length > 1 && (
                      <button type="button" onClick={() => removeSimilar(idx)} className="text-red-400 px-2">✕</button>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* DYNAMIC SUBMIT BUTTON ACCORDING TO STATUS */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`btn w-full border-none text-base font-bold shadow-lg transition disabled:opacity-50 ${
                selectedStatus === 'published'
                  ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white hover:shadow-emerald-500/25'
                  : selectedStatus === 'in_review'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:shadow-amber-500/25'
                  : 'bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 text-white hover:shadow-purple-500/25'
              }`}
            >
              {isSubmitting ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : selectedStatus === 'published' ? (
                'Validate with Judge0 & Publish Problem'
              ) : selectedStatus === 'in_review' ? (
                'Submit for Review (Skip Judge0 Sandbox)'
              ) : (
                'Save as Draft (Skip Judge0 Sandbox)'
              )}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AdminCreateProblem;