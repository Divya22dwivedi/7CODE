// AdminCourseManager.jsx
import React, { useState, useEffect } from 'react';
import {
  Trash2,
  Edit2,
  Plus,
  Save,
  X,
  Layers,
  User,
  DollarSign,
  BookOpen,
  ExternalLink,
  MessageSquare,
  Star,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

const IT_CATEGORIES = [
  "Full Stack Web Development",
  "Frontend Development",
  "Backend Development",
  "Mobile App Development",
  "Data Structures & Algorithms (DSA)",
  "System Design & Architecture",
  "Data Science & Machine Learning",
  "Artificial Intelligence & GenAI",
  "DevOps & Cloud Computing",
  "Cybersecurity & Ethical Hacking",
  "Blockchain & Web3",
  "Database Administration & Engineering",
  "Software Testing & Quality Assurance",
  "UI/UX Design & Product Design",
  "Programming Languages",
  "Other Tech",
];

const INITIAL_FORM_STATE = {
  title: '',
  category: 'Full Stack Web Development',
  chapters: 0,
  items: 0,
  isPaid: true,
  originalPrice: '',
  discountedPrice: '',
  currency: 'INR',
  exclusiveCoupon: {
    code: '7CODEARENA',
    discountPercentage: 0,
    validTill: '',
  },
  instructor: {
    name: '',
    bio: '',
    avatar: '',
    organization: '',
    socialLinks: { youtube: '', twitter: '', website: '' },
  },
  level: 'Beginner',
  duration: { totalHours: '', totalLectures: '' },
  language: 'Hindi',
  certificateProvided: true,
  accessType: 'Lifetime',
  format: 'Self-Paced (Recorded)',
  batchDetails: { startDate: '', scheduleText: '' },
  support: {
    hasDoubtSupport: false,
    supportChannel: 'Discord',
    hasLiveTaSessions: false,
  },
  careerServices: {
    placementAssistance: false,
    hasMockInterviews: false,
    hasResumeReview: false,
  },
  contentMetrics: {
    totalAssignments: 0,
    totalQuizzes: 0,
    sourceCodeIncluded: true,
    downloadableResources: true,
  },
  refundPolicy: {
    hasRefund: false,
    refundDays: 0,
    refundPolicyUrl: '',
  },
  topics: [{ title: '', subtopics: [''] }],
  projects: [{ title: '', description: '', techStack: [''] }],
  prerequisites: [''],
  skillsLearned: [''],
  highlights: {
    pros: [''],
    cons: [''],
  },
  badges: {
    isBestSeller: false,
    isTrending: false,
    isHandsOnHeavy: false,
  },
  targetAudience: [''],
  contentFreshness: {
    lastUpdatedYear: 2026,
    techVersionsCovered: [''],
  },
  links: {
    officialUrl: '',
    affiliateUrl: '',
    freePreviewUrl: '',
  },
  color: '#6366F1',
  featured: false,
  isActive: true,
};

export default function AdminCourseManager() {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  /* Modal state for details & reviews */
  const [modalConfig, setModalConfig] = useState(null); // { type: 'reviews' | 'details', course: {} }

  /* ---------------- FETCH COURSES ---------------- */
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/course/admin/getcourses?limit=100');
      const list = res.data?.data || res.data || [];
      setCourses(list);
    } catch (err) {
      console.error('Failed to fetch courses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const resetForm = () => {
    setIsEditing(null);
    setFormData(INITIAL_FORM_STATE);
    setActiveTab('basic');
  };

  /* ---------------- NESTED STATE HANDLERS ---------------- */
  const handleNestedChange = (parent, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value,
      },
    }));
  };

  const handleDeepNestedChange = (l1, l2, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [l1]: {
        ...prev[l1],
        [l2]: {
          ...prev[l1][l2],
          [field]: value,
        },
      },
    }));
  };

  /* ---------------- CREATE / UPDATE ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const clean = (arr) => (arr || []).map((x) => x.trim()).filter(Boolean);

    const payload = {
      ...formData,
      chapters: Number(formData.chapters) || 0,
      items: Number(formData.items) || 0,
      originalPrice: formData.isPaid ? Number(formData.originalPrice) || 0 : 0,
      discountedPrice: Number(formData.discountedPrice) || 0,
      duration: {
        totalHours: Number(formData.duration.totalHours) || 0,
        totalLectures: Number(formData.duration.totalLectures) || 0,
      },
      contentMetrics: {
        ...formData.contentMetrics,
        totalAssignments: Number(formData.contentMetrics.totalAssignments) || 0,
        totalQuizzes: Number(formData.contentMetrics.totalQuizzes) || 0,
      },
      refundPolicy: {
        ...formData.refundPolicy,
        refundDays: Number(formData.refundPolicy.refundDays) || 0,
      },
      contentFreshness: {
        ...formData.contentFreshness,
        lastUpdatedYear: Number(formData.contentFreshness.lastUpdatedYear) || 2026,
        techVersionsCovered: clean(formData.contentFreshness.techVersionsCovered),
      },
      prerequisites: clean(formData.prerequisites),
      skillsLearned: clean(formData.skillsLearned),
      targetAudience: clean(formData.targetAudience),
      highlights: {
        pros: clean(formData.highlights.pros),
        cons: clean(formData.highlights.cons),
      },
      topics: formData.topics
        .filter((t) => t.title && t.title.trim())
        .map((t) => ({
          title: t.title.trim(),
          subtopics: clean(t.subtopics),
        })),
      projects: formData.projects
        .filter((p) => p.title && p.title.trim())
        .map((p) => ({
          title: p.title.trim(),
          description: p.description || '',
          techStack: clean(p.techStack),
        })),
    };

    try {
      if (isEditing) {
        await axiosClient.put(`/course/admin/updatecourse/${isEditing}`, payload);
      } else {
        await axiosClient.post('/course/admin/createcourse', payload);
      }
      resetForm();
      fetchCourses();
    } catch (err) {
      console.error('Failed to save course:', err?.response?.data || err.message);
      alert(err?.response?.data?.message || 'Error occurred while saving course');
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this course permanently?')) return;
    try {
      await axiosClient.delete(`/course/admin/deletecourse/${id}`);
      fetchCourses();
    } catch (err) {
      console.error('Failed to delete course:', err);
      alert('Delete failed');
    }
  };

  /* ---------------- EDIT PRE-FILL ---------------- */
  const handleEditClick = (c) => {
    setIsEditing(c._id);
    setFormData({
      ...INITIAL_FORM_STATE,
      ...c,
      originalPrice: c.originalPrice ?? '',
      discountedPrice: c.discountedPrice ?? '',
      duration: {
        totalHours: c.duration?.totalHours ?? '',
        totalLectures: c.duration?.totalLectures ?? '',
      },
      instructor: {
        ...INITIAL_FORM_STATE.instructor,
        ...(c.instructor || {}),
        socialLinks: {
          ...INITIAL_FORM_STATE.instructor.socialLinks,
          ...(c.instructor?.socialLinks || {}),
        },
      },
      support: { ...INITIAL_FORM_STATE.support, ...(c.support || {}) },
      careerServices: { ...INITIAL_FORM_STATE.careerServices, ...(c.careerServices || {}) },
      contentMetrics: { ...INITIAL_FORM_STATE.contentMetrics, ...(c.contentMetrics || {}) },
      refundPolicy: { ...INITIAL_FORM_STATE.refundPolicy, ...(c.refundPolicy || {}) },
      badges: { ...INITIAL_FORM_STATE.badges, ...(c.badges || {}) },
      links: { ...INITIAL_FORM_STATE.links, ...(c.links || {}) },
      contentFreshness: {
        ...INITIAL_FORM_STATE.contentFreshness,
        ...(c.contentFreshness || {}),
      },
      highlights: {
        pros: c.highlights?.pros?.length ? c.highlights.pros : [''],
        cons: c.highlights?.cons?.length ? c.highlights.cons : [''],
      },
      topics: c.topics?.length ? c.topics : [{ title: '', subtopics: [''] }],
      projects: c.projects?.length
        ? c.projects.map((p) => ({ ...p, techStack: p.techStack || [''] }))
        : [{ title: '', description: '', techStack: [''] }],
      prerequisites: c.prerequisites?.length ? c.prerequisites : [''],
      skillsLearned: c.skillsLearned?.length ? c.skillsLearned : [''],
      targetAudience: c.targetAudience?.length ? c.targetAudience : [''],
    });
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans">
      <Header />

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {/* Top Header */}
        <div className="flex justify-between items-center mb-8 pb-4 border-b border-white/10">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
              Admin Course Manager
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Configure course offerings, original creators, syllabus, and comparison metrics
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-sm bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition"
          >
            ← Back
          </button>
        </div>

        {/* Course Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-12 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              {isEditing ? <Edit2 className="text-purple-400" size={22} /> : <Plus className="text-pink-400" size={22} />}
              {isEditing ? 'Edit Course Record' : 'Create Course Record'}
            </h2>
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs bg-red-500/20 text-red-300 border border-red-500/30 px-3 py-1.5 rounded-md hover:bg-red-500/30"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {/* Form Tabs */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-3">
            {[
              { id: 'basic', label: 'Basic & Pricing', icon: DollarSign },
              { id: 'instructor', label: 'Instructor Details', icon: User },
              { id: 'curriculum', label: 'Curriculum & Projects', icon: BookOpen },
              { id: 'comparison', label: 'Comparison & Features', icon: Layers },
              { id: 'links', label: 'Links & Badges', icon: ExternalLink },
            ].map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === id
                    ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: BASIC & PRICING */}
          {activeTab === 'basic' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Course Title *</label>
                <input
                  required
                  placeholder="e.g. Master Full Stack Web Development"
                  value={formData.title}
                  onChange={(e) => setFormData((p) => ({ ...p, title: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm focus:border-purple-500 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData((p) => ({ ...p, category: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm focus:border-purple-500 outline-none"
                >
                  {IT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Delivery Format</label>
                <select
                  value={formData.format}
                  onChange={(e) => setFormData((p) => ({ ...p, format: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                >
                  <option value="Self-Paced (Recorded)">Self-Paced (Recorded)</option>
                  <option value="Live Cohort">Live Cohort</option>
                  <option value="Hybrid (Live + Recorded)">Hybrid (Live + Recorded)</option>
                  <option value="Bootcamp">Bootcamp</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Level</label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData((p) => ({ ...p, level: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="All Levels">All Levels</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Language</label>
                <input
                  value={formData.language}
                  onChange={(e) => setFormData((p) => ({ ...p, language: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  placeholder="e.g. Hindi / English"
                />
              </div>

              <div className="flex items-center gap-3 bg-slate-950/60 p-3 rounded-lg border border-white/10">
                <input
                  type="checkbox"
                  id="isPaid"
                  checked={formData.isPaid}
                  onChange={(e) => setFormData((p) => ({ ...p, isPaid: e.target.checked }))}
                  className="w-5 h-5 accent-purple-500 cursor-pointer"
                />
                <label htmlFor="isPaid" className="text-sm font-medium cursor-pointer">Paid Course</label>
              </div>

              {formData.isPaid && (
                <>
                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Original Price ({formData.currency})</label>
                    <input
                      type="number"
                      placeholder="e.g. 5999"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData((p) => ({ ...p, originalPrice: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Discounted Price ({formData.currency})</label>
                    <input
                      type="number"
                      placeholder="e.g. 2999"
                      value={formData.discountedPrice}
                      onChange={(e) => setFormData((p) => ({ ...p, discountedPrice: e.target.value }))}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Total Hours</label>
                <input
                  type="number"
                  placeholder="e.g. 45"
                  value={formData.duration.totalHours}
                  onChange={(e) => handleNestedChange('duration', 'totalHours', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Total Lectures</label>
                <input
                  type="number"
                  placeholder="e.g. 95"
                  value={formData.duration.totalLectures}
                  onChange={(e) => handleNestedChange('duration', 'totalLectures', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Accent Color</label>
                <div className="flex gap-2">
                  <input
                    type="color"
                    value={formData.color || '#6366F1'}
                    onChange={(e) => setFormData((p) => ({ ...p, color: e.target.value }))}
                    className="h-10 w-14 bg-transparent border-0 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.color}
                    onChange={(e) => setFormData((p) => ({ ...p, color: e.target.value }))}
                    className="flex-1 bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                    placeholder="#6366F1"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INSTRUCTOR */}
          {activeTab === 'instructor' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Instructor Name *</label>
                <input
                  required
                  placeholder="e.g. Harkirat Singh / Hitesh Choudhary"
                  value={formData.instructor.name}
                  onChange={(e) => handleNestedChange('instructor', 'name', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Organization / Brand</label>
                <input
                  placeholder="e.g. 100xDevs / Chai aur Code"
                  value={formData.instructor.organization}
                  onChange={(e) => handleNestedChange('instructor', 'organization', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Avatar Photo URL</label>
                <input
                  placeholder="https://images.com/avatar.jpg"
                  value={formData.instructor.avatar}
                  onChange={(e) => handleNestedChange('instructor', 'avatar', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Instructor Bio</label>
                <textarea
                  rows={2}
                  placeholder="Short author background..."
                  value={formData.instructor.bio}
                  onChange={(e) => handleNestedChange('instructor', 'bio', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">YouTube URL</label>
                <input
                  placeholder="https://youtube.com/@..."
                  value={formData.instructor.socialLinks.youtube}
                  onChange={(e) => handleDeepNestedChange('instructor', 'socialLinks', 'youtube', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Twitter / X URL</label>
                <input
                  placeholder="https://x.com/..."
                  value={formData.instructor.socialLinks.twitter}
                  onChange={(e) => handleDeepNestedChange('instructor', 'socialLinks', 'twitter', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>
            </div>
          )}

          {/* TAB 3: CURRICULUM & PROJECTS */}
          {activeTab === 'curriculum' && (
            <div className="space-y-6">
              {/* Topics */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-purple-400 uppercase tracking-wider">Curriculum Sections & Chapters</label>
                  <button
                    type="button"
                    onClick={() => setFormData((p) => ({ ...p, topics: [...p.topics, { title: '', subtopics: [''] }] }))}
                    className="text-xs bg-purple-600/30 text-purple-300 border border-purple-500/30 px-2 py-1 rounded hover:bg-purple-600/50"
                  >
                    + Add Topic Block
                  </button>
                </div>

                {formData.topics.map((top, tIdx) => (
                  <div key={tIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 mb-3 space-y-3">
                    <div className="flex gap-2 items-center">
                      <input
                        placeholder={`Topic #${tIdx + 1} Title`}
                        value={top.title}
                        onChange={(e) => {
                          const updated = [...formData.topics];
                          updated[tIdx].title = e.target.value;
                          setFormData((p) => ({ ...p, topics: updated }));
                        }}
                        className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            topics: p.topics.filter((_, i) => i !== tIdx),
                          }))
                        }
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="pl-4 border-l-2 border-purple-500/30 space-y-1.5">
                      <p className="text-xs text-slate-400">Subtopics / Lectures:</p>
                      {top.subtopics.map((sub, sIdx) => (
                        <div key={sIdx} className="flex gap-2">
                          <input
                            placeholder="Subtopic title"
                            value={sub}
                            onChange={(e) => {
                              const updated = [...formData.topics];
                              updated[tIdx].subtopics[sIdx] = e.target.value;
                              setFormData((p) => ({ ...p, topics: updated }));
                            }}
                            className="flex-1 bg-slate-900/60 border border-white/5 rounded p-1.5 text-xs outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...formData.topics];
                              updated[tIdx].subtopics = updated[tIdx].subtopics.filter((_, i) => i !== sIdx);
                              setFormData((p) => ({ ...p, topics: updated }));
                            }}
                            className="text-slate-500 hover:text-red-400"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...formData.topics];
                          updated[tIdx].subtopics.push('');
                          setFormData((p) => ({ ...p, topics: updated }));
                        }}
                        className="text-[11px] text-purple-400 hover:underline pt-1 block"
                      >
                        + Add Subtopic
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Projects */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-pink-400 uppercase tracking-wider">Hands-on Projects</label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        projects: [...p.projects, { title: '', description: '', techStack: [''] }],
                      }))
                    }
                    className="text-xs bg-pink-600/30 text-pink-300 border border-pink-500/30 px-2 py-1 rounded hover:bg-pink-600/50"
                  >
                    + Add Project
                  </button>
                </div>

                {formData.projects.map((proj, pIdx) => (
                  <div key={pIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 mb-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        placeholder={`Project #${pIdx + 1} Name`}
                        value={proj.title}
                        onChange={(e) => {
                          const updated = [...formData.projects];
                          updated[pIdx].title = e.target.value;
                          setFormData((p) => ({ ...p, projects: updated }));
                        }}
                        className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            projects: p.projects.filter((_, i) => i !== pIdx),
                          }))
                        }
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <textarea
                      placeholder="Project deliverables summary..."
                      value={proj.description}
                      onChange={(e) => {
                        const updated = [...formData.projects];
                        updated[pIdx].description = e.target.value;
                        setFormData((p) => ({ ...p, projects: updated }));
                      }}
                      className="w-full bg-slate-900/60 border border-white/5 rounded-lg p-2 text-xs outline-none"
                      rows={1}
                    />
                    <input
                      placeholder="Tech stack comma-separated (e.g. React, Express, MongoDB)"
                      value={Array.isArray(proj.techStack) ? proj.techStack.join(', ') : ''}
                      onChange={(e) => {
                        const updated = [...formData.projects];
                        updated[pIdx].techStack = e.target.value.split(',').map((x) => x.trim());
                        setFormData((p) => ({ ...p, projects: updated }));
                      }}
                      className="w-full bg-slate-900/40 border border-white/5 rounded p-1.5 text-xs text-slate-300 outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: COMPARISON PARAMETERS */}
          {activeTab === 'comparison' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Doubt Support */}
                <div className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Support & Community</h4>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.support.hasDoubtSupport}
                      onChange={(e) => handleNestedChange('support', 'hasDoubtSupport', e.target.checked)}
                      className="w-4 h-4 accent-purple-500"
                    />
                    Has Doubt Support
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.support.hasLiveTaSessions}
                      onChange={(e) => handleNestedChange('support', 'hasLiveTaSessions', e.target.checked)}
                      className="w-4 h-4 accent-purple-500"
                    />
                    Live 1:1 TA Sessions
                  </label>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Community Platform</label>
                    <select
                      value={formData.support.supportChannel}
                      onChange={(e) => handleNestedChange('support', 'supportChannel', e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded p-1.5 text-xs outline-none"
                    >
                      {['Discord', 'Telegram', 'Slack', 'Dedicated Forum', 'WhatsApp', 'None'].map((ch) => (
                        <option key={ch} value={ch}>{ch}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Placement */}
                <div className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Career Services</h4>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.careerServices.placementAssistance}
                      onChange={(e) => handleNestedChange('careerServices', 'placementAssistance', e.target.checked)}
                      className="w-4 h-4 accent-pink-500"
                    />
                    Placement Assistance
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.careerServices.hasMockInterviews}
                      onChange={(e) => handleNestedChange('careerServices', 'hasMockInterviews', e.target.checked)}
                      className="w-4 h-4 accent-pink-500"
                    />
                    Mock Interviews
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.careerServices.hasResumeReview}
                      onChange={(e) => handleNestedChange('careerServices', 'hasResumeReview', e.target.checked)}
                      className="w-4 h-4 accent-pink-500"
                    />
                    Resume Reviews
                  </label>
                </div>

                {/* Refund */}
                <div className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Refund Policy</h4>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.refundPolicy.hasRefund}
                      onChange={(e) => handleNestedChange('refundPolicy', 'hasRefund', e.target.checked)}
                      className="w-4 h-4 accent-emerald-500"
                    />
                    Money-Back Guarantee
                  </label>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Refund Days Window</label>
                    <input
                      type="number"
                      placeholder="e.g. 7"
                      value={formData.refundPolicy.refundDays}
                      onChange={(e) => handleNestedChange('refundPolicy', 'refundDays', e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded p-1.5 text-xs outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Highlights: Pros & Cons */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-emerald-400 block mb-1">Key Pros (Comma separated)</label>
                  <input
                    value={formData.highlights.pros.join(', ')}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        highlights: { ...p.highlights, pros: e.target.value.split(',') },
                      }))
                    }
                    placeholder="e.g. Comprehensive syllabus, High TA availability"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-amber-400 block mb-1">Key Cons / Caveats (Comma separated)</label>
                  <input
                    value={formData.highlights.cons.join(', ')}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        highlights: { ...p.highlights, cons: e.target.value.split(',') },
                      }))
                    }
                    placeholder="e.g. Fast-paced, Demands heavy weekly commitments"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              {/* Skills Learned & Prerequisites */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Skills Covered (Tags)</label>
                  <input
                    value={formData.skillsLearned.join(', ')}
                    onChange={(e) => setFormData((p) => ({ ...p, skillsLearned: e.target.value.split(',') }))}
                    placeholder="e.g. React, Express, MongoDB, Docker, Git"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 block mb-1">Prerequisites</label>
                  <input
                    value={formData.prerequisites.join(', ')}
                    onChange={(e) => setFormData((p) => ({ ...p, prerequisites: e.target.value.split(',') }))}
                    placeholder="e.g. Basic HTML/CSS, Familiarity with terminal"
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: LINKS & BADGES */}
          {activeTab === 'links' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Official Course URL *</label>
                <input
                  required
                  placeholder="https://original-course-platform.com/..."
                  value={formData.links.officialUrl}
                  onChange={(e) => handleNestedChange('links', 'officialUrl', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Affiliate / Promo Link</label>
                <input
                  placeholder="https://original-course-platform.com/?ref=..."
                  value={formData.links.affiliateUrl}
                  onChange={(e) => handleNestedChange('links', 'affiliateUrl', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Free Demo / Trailer Video URL</label>
                <input
                  placeholder="https://youtube.com/watch?v=..."
                  value={formData.links.freePreviewUrl}
                  onChange={(e) => handleNestedChange('links', 'freePreviewUrl', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              {/* Badges & Flags */}
              <div className="md:col-span-2 flex flex-wrap gap-6 bg-slate-950 p-4 rounded-xl border border-white/5">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.badges.isBestSeller}
                    onChange={(e) => handleNestedChange('badges', 'isBestSeller', e.target.checked)}
                    className="w-4 h-4 accent-amber-400"
                  />
                  🏆 Best Seller
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.badges.isTrending}
                    onChange={(e) => handleNestedChange('badges', 'isTrending', e.target.checked)}
                    className="w-4 h-4 accent-purple-400"
                  />
                  🔥 Trending
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.badges.isHandsOnHeavy}
                    onChange={(e) => handleNestedChange('badges', 'isHandsOnHeavy', e.target.checked)}
                    className="w-4 h-4 accent-pink-400"
                  />
                  🛠️ Project-Heavy
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.featured}
                    onChange={(e) => setFormData((p) => ({ ...p, featured: e.target.checked }))}
                    className="w-4 h-4 accent-yellow-400"
                  />
                  ⭐ Featured on Home
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                    className="w-4 h-4 accent-emerald-500"
                  />
                  ✅ Publicly Active
                </label>
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="mt-8 pt-5 border-t border-white/10 flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-purple-600/30 transition cursor-pointer"
            >
              <Save size={18} /> {isEditing ? 'Save & Update Course' : 'Publish Course'}
            </button>
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-white/5 border border-white/10 hover:bg-white/10 px-5 rounded-xl text-sm font-medium"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* Existing Courses Catalog Cards */}
        <div className="mb-6 flex justify-between items-center">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <BookOpen className="text-purple-400" size={20} />
            Published Courses ({courses.length})
          </h3>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading catalog...</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-slate-900/40 rounded-2xl border border-white/5">
            No courses found. Add a course above to initialize your catalog.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((c) => (
              <div
                key={c._id}
                className="bg-slate-900/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-purple-500/50 transition-all shadow-xl"
              >
                <div>
                  <div
                    className="p-4 relative"
                    style={{ backgroundColor: c.color ? `${c.color}22` : '#6366f122' }}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/10 text-slate-300">
                        {c.category}
                      </span>
                      {c.featured && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-400 text-black">
                          Featured
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-white mt-2 line-clamp-2">{c.title}</h3>
                    <p className="text-xs text-purple-300 mt-1 font-medium">
                      By {c.instructor?.name || 'Unknown'} {c.instructor?.organization && `(${c.instructor.organization})`}
                    </p>
                  </div>

                  <div className="p-4 space-y-2 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Price:</span>
                      <span className="font-semibold text-slate-200">
                        {c.isPaid
                          ? `${c.currency || 'INR'} ${c.discountedPrice || c.originalPrice}`
                          : 'Free'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery / Level:</span>
                      <span className="text-slate-200">{c.format} • {c.level}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Duration / Lectures:</span>
                      <span className="text-slate-200">
                        {c.duration?.totalHours || 0} hrs • {c.duration?.totalLectures || 0} vids
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Doubt Support:</span>
                      <span className={c.support?.hasDoubtSupport ? 'text-emerald-400' : 'text-slate-500'}>
                        {c.support?.hasDoubtSupport ? `Yes (${c.support.supportChannel})` : 'No'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-semibold ${c.isActive ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-white/5 flex justify-between items-center bg-slate-950/40">
                  <div className="flex gap-2">
                    {c.links?.officialUrl && (
                      <a
                        href={c.links.officialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded"
                        title="Open Official Link"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}
                    <button
                      onClick={() => setModalConfig({ type: 'reviews', course: c })}
                      className="p-1.5 text-purple-400 hover:bg-purple-500/10 rounded flex items-center gap-1 text-xs"
                      title="View Reviews"
                    >
                      <MessageSquare size={15} />
                      <span>{c.numReviews || 0}</span>
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditClick(c)}
                      className="p-2 bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg hover:bg-indigo-600/50 transition cursor-pointer"
                      title="Edit Course"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(c._id)}
                      className="p-2 bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-600/50 transition cursor-pointer"
                      title="Delete Course"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Modal for Reviews & Inspect */}
      {modalConfig && (
        <Modal
          modalConfig={modalConfig}
          close={() => setModalConfig(null)}
          onReviewAdded={fetchCourses}
        />
      )}

      <Footer />
    </div>
  );
}

/* ---------------- REVIEWS & DETAILS MODAL ---------------- */
const Modal = ({ modalConfig, close, onReviewAdded }) => {
  const { course, type } = modalConfig;
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (type === 'reviews' && course?._id) {
      const fetchReviews = async () => {
        try {
          setLoading(true);
          const res = await axiosClient.get(`/course/getreviews/${course._id}`);
          setReviews(res.data?.data || res.data || []);
        } catch (err) {
          console.error('Failed to load reviews:', err);
        } finally {
          setLoading(false);
        }
      };
      fetchReviews();
    }
  }, [type, course]);

  const handleAddReview = async () => {
    if (!reviewText.trim()) return alert('Please enter review comment');
    try {
      setSubmitting(true);
      await axiosClient.post('/course/addreviews', {
        courseId: course._id,
        rating: userRating,
        comment: reviewText.trim(),
      });
      alert('Review posted successfully');
      setShowReviewForm(false);
      setReviewText('');
      close();
      onReviewAdded();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-slate-900 border border-white/10 w-full max-w-xl rounded-2xl p-6 shadow-2xl relative max-h-[85vh] overflow-y-auto text-slate-100">
        <button
          onClick={close}
          className="absolute top-4 right-4 p-1 text-slate-400 hover:text-white rounded-lg hover:bg-white/10"
        >
          <X size={18} />
        </button>

        <div className="mb-4">
          <h2 className="text-xl font-bold">{course.title}</h2>
          <p className="text-xs text-purple-400">
            Instructor: {course.instructor?.name || 'Unknown'} | Average Rating: {course.rating ? course.rating.toFixed(1) : 0} ★
          </p>
        </div>

        {type === 'reviews' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <span className="text-sm font-semibold">User Reviews ({reviews.length})</span>
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="text-xs bg-purple-600 hover:bg-purple-500 text-white px-3 py-1.5 rounded-lg"
              >
                {showReviewForm ? 'Cancel Form' : '+ Add Test Review'}
              </button>
            </div>

            {showReviewForm && (
              <div className="bg-slate-950 p-4 rounded-xl border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setUserRating(star)}
                      className={`text-lg transition ${
                        star <= userRating ? 'text-amber-400' : 'text-slate-600'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  placeholder="Write test feedback or review..."
                  className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-xs text-slate-200 outline-none"
                  rows={2}
                />
                <button
                  disabled={submitting}
                  onClick={handleAddReview}
                  className="w-full py-2 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg text-xs font-semibold text-white"
                >
                  {submitting ? 'Submitting...' : 'Post Review'}
                </button>
              </div>
            )}

            {loading ? (
              <p className="text-xs text-slate-500 py-4 text-center">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No reviews submitted yet.</p>
            ) : (
              <div className="space-y-2">
                {reviews.map((r, i) => (
                  <div key={i} className="bg-slate-950/80 p-3 rounded-xl border border-white/5 space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-purple-300">{r.name || 'Anonymous User'}</span>
                      <span className="text-amber-400">{'★'.repeat(r.rating || 5)}</span>
                    </div>
                    <p className="text-xs text-slate-300">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};