import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Save, Search } from 'lucide-react';

import axiosClient from '../../../utils/axiosClient';
import CertCard from './CertCard';
import { INITIAL_TRACK_FORM, MCQ_CATEGORIES } from './certifyFormHelpers';

const CertifyTrackForm = ({
  initialValues = INITIAL_TRACK_FORM,
  submitLabel = 'Save Track',
  submitting = false,
  onSubmit,
}) => {
  const [form, setForm] = useState(initialValues);
  const [pools, setPools] = useState({ mcqs: [], problems: [] });
  const [mcqSearch, setMcqSearch] = useState('');
  const [dsaSearch, setDsaSearch] = useState('');

  useEffect(() => {
    setForm(initialValues);
  }, [initialValues]);

  useEffect(() => {
    let active = true;
    const loadPools = async () => {
      try {
        const { data } = await axiosClient.get('/certify/admin/question-pools');
        if (active) {
          setPools({
            mcqs: data.mcqs || [],
            problems: data.problems || [],
          });
        }
      } catch (err) {
        if (active) {
          toast.error(err.response?.data?.message || 'Failed to load question pools');
        }
      }
    };
    loadPools();
    return () => {
      active = false;
    };
  }, []);

  const toggleArrayItem = (field, value) => {
    setForm((prev) => {
      const exists = prev[field].includes(value);
      return {
        ...prev,
        [field]: exists ? prev[field].filter((v) => v !== value) : [...prev[field], value],
      };
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || undefined,
      category: form.category,
      level: form.level,
      iconText: form.iconText.trim() || '</>',
      description: form.description.trim(),
      skillsCovered: form.skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      durationMinutes: Number(form.durationMinutes),
      passingPercentage: Number(form.passingPercentage),
      cooldownHours: Number(form.cooldownHours),
      maxTabSwitches: Number(form.maxTabSwitches),
      order: Number(form.order),
      isActive: Boolean(form.isActive),
      mcqConfig: {
        count: Number(form.mcqCount),
        categories: form.mcqCategories,
        mcqIds: form.mcqIds,
      },
      dsaConfig: {
        count: Number(form.dsaCount),
        problemIds: form.problemIds,
      },
    };
    onSubmit(payload);
  };

  const previewTrack = {
    title: form.title || 'Certification Title',
    iconText: form.iconText || '</>',
    level: form.level,
    durationMinutes: Number(form.durationMinutes) || 45,
    passingPercentage: Number(form.passingPercentage) || 70,
    mcqConfig: { count: Number(form.mcqCount) || 0 },
    dsaConfig: { count: Number(form.dsaCount) || 0 },
    userStatus: 'NOT_STARTED',
  };

  const filteredMcqs = pools.mcqs.filter(
    (m) =>
      !mcqSearch.trim() ||
      m.question?.toLowerCase().includes(mcqSearch.toLowerCase()) ||
      m.category?.toLowerCase().includes(mcqSearch.toLowerCase())
  );

  const filteredProblems = pools.problems.filter(
    (p) =>
      !dsaSearch.trim() ||
      p.title?.toLowerCase().includes(dsaSearch.toLowerCase()) ||
      p.difficulty?.toLowerCase().includes(dsaSearch.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <form
        onSubmit={handleFormSubmit}
        className="lg:col-span-2 bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-6"
      >
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="React (Basic)"
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Slug (auto if blank)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="react-basic"
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Icon Text</label>
            <input
              type="text"
              maxLength={10}
              value={form.iconText}
              onChange={(e) => setForm({ ...form, iconText: e.target.value })}
              placeholder="R / JS / </>"
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            >
              <option value="Skill">Skill</option>
              <option value="Role">Role</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Level</label>
            <select
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            >
              <option value="Basic">Basic</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Role">Role</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Display Order
            </label>
            <input
              type="number"
              value={form.order}
              onChange={(e) => setForm({ ...form, order: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>
        </div>

        {/* Rules */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Duration (mins)
            </label>
            <input
              type="number"
              min={5}
              max={240}
              value={form.durationMinutes}
              onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">Passing %</label>
            <input
              type="number"
              min={1}
              max={100}
              value={form.passingPercentage}
              onChange={(e) => setForm({ ...form, passingPercentage: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Cooldown (hrs)
            </label>
            <input
              type="number"
              min={0}
              value={form.cooldownHours}
              onChange={(e) => setForm({ ...form, cooldownHours: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Max Tab Switches
            </label>
            <input
              type="number"
              min={1}
              value={form.maxTabSwitches}
              onChange={(e) => setForm({ ...form, maxTabSwitches: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>
        </div>

        {/* Counts & Skills */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">MCQ Count</label>
            <input
              type="number"
              min={0}
              value={form.mcqCount}
              onChange={(e) => setForm({ ...form, mcqCount: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-300 mb-1">
              Coding Problem Count
            </label>
            <input
              type="number"
              min={0}
              value={form.dsaCount}
              onChange={(e) => setForm({ ...form, dsaCount: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
            />
          </div>

          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="accent-emerald-400"
              />
              Track Active
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">
            Skills Covered (comma separated)
          </label>
          <input
            type="text"
            value={form.skillsText}
            onChange={(e) => setForm({ ...form, skillsText: e.target.value })}
            placeholder="React, Hooks, JavaScript"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-1">Description</label>
          <textarea
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Short summary shown to students before starting the test"
            className="w-full px-3 py-2 rounded-lg bg-slate-900/70 border border-white/20 text-white text-sm"
          />
        </div>

        {/* MCQ Category Filter */}
        <div>
          <label className="block text-xs font-semibold text-gray-300 mb-2">
            Auto-Pick MCQ Categories (leave empty for any active MCQ)
          </label>
          <div className="flex flex-wrap gap-2">
            {MCQ_CATEGORIES.map((cat) => {
              const selected = form.mcqCategories.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleArrayItem('mcqCategories', cat)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold border cursor-pointer transition-colors ${
                    selected
                      ? 'bg-emerald-500 text-white border-emerald-400'
                      : 'bg-slate-900/60 text-gray-300 border-white/15 hover:border-white/40'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Curated Specific MCQs */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="text-xs font-semibold text-gray-300">
              Specific MCQs ({form.mcqIds.length} selected — optional)
            </label>
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={mcqSearch}
                onChange={(e) => setMcqSearch(e.target.value)}
                placeholder="Search MCQs..."
                className="pl-7 pr-2.5 py-1 rounded bg-slate-900/70 border border-white/20 text-xs text-white"
              />
            </div>
          </div>
          <div className="max-h-44 overflow-y-auto bg-slate-900/60 border border-white/15 rounded-lg p-3 space-y-2">
            {filteredMcqs.length === 0 ? (
              <div className="text-xs text-gray-400">No matching active MCQs found.</div>
            ) : (
              filteredMcqs.map((m) => (
                <label
                  key={m._id}
                  className="flex items-start gap-2 text-xs text-gray-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.mcqIds.includes(String(m._id))}
                    onChange={() => toggleArrayItem('mcqIds', String(m._id))}
                    className="mt-0.5 accent-emerald-400"
                  />
                  <span>
                    <span className="text-emerald-300 font-semibold">[{m.category}]</span>{' '}
                    {m.question} <span className="text-gray-400">({m.difficulty})</span>
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        {/* Curated Specific DSA Problems */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label className="text-xs font-semibold text-gray-300">
              Specific Coding Problems ({form.problemIds.length} selected — optional)
            </label>
            <div className="relative">
              <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={dsaSearch}
                onChange={(e) => setDsaSearch(e.target.value)}
                placeholder="Search coding problems..."
                className="pl-7 pr-2.5 py-1 rounded bg-slate-900/70 border border-white/20 text-xs text-white"
              />
            </div>
          </div>
          <div className="max-h-40 overflow-y-auto bg-slate-900/60 border border-white/15 rounded-lg p-3 space-y-2">
            {filteredProblems.length === 0 ? (
              <div className="text-xs text-gray-400">No matching coding problems found.</div>
            ) : (
              filteredProblems.map((p) => (
                <label
                  key={p._id}
                  className="flex items-center gap-2 text-xs text-gray-200 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={form.problemIds.includes(String(p._id))}
                    onChange={() => toggleArrayItem('problemIds', String(p._id))}
                    className="accent-emerald-400"
                  />
                  <span>
                    {p.title}{' '}
                    <span className="text-gray-400">
                      ({p.difficulty} • {p.status})
                    </span>
                  </span>
                </label>
              ))
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-success gap-2"
          >
            <Save size={16} />
            {submitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>

      {/* Live Student Card Preview */}
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-4 sticky top-6">
        <div className="text-sm font-bold uppercase tracking-wider text-gray-300">
          Live Student Card Preview
        </div>
        <CertCard
          track={previewTrack}
          onSelectTrack={() => {}}
          onViewCertificate={() => {}}
        />
        <div className="text-xs text-gray-300 space-y-1">
          <div>
            <strong>Category:</strong> {form.category}
          </div>
          <div>
            <strong>Selection Mode:</strong>{' '}
            {form.mcqIds.length > 0 || form.problemIds.length > 0
              ? 'Curated Specific Questions'
              : 'Auto-Random from Pool'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertifyTrackForm;
