import React, { useState, useEffect } from 'react';
import {
  Trash2,
  Edit2,
  Plus,
  Save,
  X,
  HelpCircle,
  BookOpen,
  Tag,
  Star,
  ExternalLink
} from 'lucide-react';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

const HELP_CATEGORIES = [
  "Getting Started",
  "Coding Arena & Battles",
  "Account & Profile",
  "Subscriptions & Payments",
  "Courses & Learning",
  "Technical Support",
  "Other"
];

const INITIAL_FORM_STATE = {
  title: '',
  slug: '',
  category: 'Getting Started',
  content: '',
  tags: [''],
  isPromoted: false,
  isActive: true,
};

export default function AdminHelpManager() {
  const navigate = useNavigate();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [activeTab, setActiveTab] = useState('content');
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  /* ---------------- FETCH ARTICLES ---------------- */
  const fetchArticles = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/help/getallarticle?all=true');
      const list = res.data?.data || res.data || [];
      setArticles(list);
    } catch (err) {
      console.error('Failed to fetch help articles:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const resetForm = () => {
    setIsEditing(null);
    setFormData(INITIAL_FORM_STATE);
    setActiveTab('content');
  };

  /* ---------------- AUTO-GENERATE SLUG FROM TITLE ---------------- */
  const handleTitleChange = (e) => {
    const val = e.target.value;
    setFormData((p) => ({
      ...p,
      title: val,
      slug: !isEditing 
        ? val.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '')
        : p.slug
    }));
  };

  /* ---------------- CREATE / UPDATE ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanTags = (formData.tags || []).map((t) => t.trim()).filter(Boolean);

    const payload = {
      ...formData,
      tags: cleanTags,
    };

    try {
      if (isEditing) {
        await axiosClient.put(`/help/updatearticle/${isEditing}`, payload);
        alert('Help article updated successfully 🚀');
      } else {
        await axiosClient.post('/help/createarticle', payload);
        alert('Help article created successfully 🚀');
      }
      resetForm();
      fetchArticles();
    } catch (err) {
      console.error('Failed to save help article:', err?.response?.data || err.message);
      alert(err?.response?.data?.msg || err?.response?.data?.message || 'Error occurred while saving help article');
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this help article permanently?')) return;
    try {
      await axiosClient.delete(`/help/deletearticle/${id}`);
      fetchArticles();
    } catch (err) {
      console.error('Failed to delete article:', err);
      alert('Delete failed');
    }
  };

  /* ---------------- EDIT PRE-FILL ---------------- */
  const handleEditClick = (art) => {
    setIsEditing(art._id);
    setFormData({
      ...INITIAL_FORM_STATE,
      ...art,
      tags: art.tags?.length ? art.tags : [''],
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
              Admin Help & Support Manager
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Create and maintain knowledge base articles, troubleshooting FAQs, and promoted guidance
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 text-sm bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition"
          >
            ← Back
          </button>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-12 shadow-2xl"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              {isEditing ? <Edit2 className="text-purple-400" size={22} /> : <Plus className="text-pink-400" size={22} />}
              {isEditing ? 'Edit Help Article' : 'Create Help Article'}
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
              { id: 'content', label: 'Article Details', icon: BookOpen },
              { id: 'settings', label: 'Tags, Promoted & Status', icon: Star },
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

          {/* TAB 1: ARTICLE DETAILS */}
          {activeTab === 'content' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Article Title *</label>
                  <input
                    required
                    placeholder="e.g. How to participate in coding battles"
                    value={formData.title}
                    onChange={handleTitleChange}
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
                    {HELP_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">URL Slug *</label>
                <input
                  required
                  placeholder="e.g. how-to-participate-in-coding-battles"
                  value={formData.slug}
                  onChange={(e) => setFormData((p) => ({ ...p, slug: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm font-mono text-purple-300 outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Content (HTML or Markdown) *</label>
                <textarea
                  required
                  rows={8}
                  placeholder="Write clear step-by-step instructions or markdown formatting here..."
                  value={formData.content}
                  onChange={(e) => setFormData((p) => ({ ...p, content: e.target.value }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-3 text-sm font-mono outline-none focus:border-purple-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: SETTINGS & TAGS */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Tags (Comma-separated)</label>
                <input
                  placeholder="e.g. battles, room, rules, entry fee"
                  value={formData.tags.join(', ')}
                  onChange={(e) => setFormData((p) => ({ ...p, tags: e.target.value.split(',') }))}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              <div className="flex flex-wrap gap-6 bg-slate-950 p-4 rounded-xl border border-white/5">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isPromoted}
                    onChange={(e) => setFormData((p) => ({ ...p, isPromoted: e.target.checked }))}
                    className="w-4 h-4 accent-amber-400"
                  />
                  ⭐ Promoted Article (Featured in FAQs)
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
              <Save size={18} /> {isEditing ? 'Save & Update Article' : 'Publish Help Article'}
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

        {/* Existing Articles Catalog Cards */}
        <div className="mb-6 flex justify-between items-center">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <HelpCircle className="text-purple-400" size={20} />
            Published Help Articles ({articles.length})
          </h3>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading knowledge base...</div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-slate-900/40 rounded-2xl border border-white/5">
            No help articles found. Create one above to initialize your knowledge base.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art) => (
              <div
                key={art._id}
                className="bg-slate-900/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-purple-500/50 transition-all shadow-xl"
              >
                <div className="p-4">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300">
                      {art.category}
                    </span>
                    {art.isPromoted && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400 text-black">
                        Promoted
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-white mt-3 line-clamp-2">{art.title}</h3>
                  <p className="text-xs font-mono text-purple-400 mt-1 truncate">/{art.slug}</p>

                  <div className="mt-4 space-y-1 text-xs text-slate-400">
                    <div className="flex justify-between">
                      <span>Views:</span>
                      <span className="text-slate-200">{art.views || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Helpful Rating:</span>
                      <span className="text-emerald-400">👍 {art.helpful || 0} / 👎 {art.notHelpful || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Status:</span>
                      <span className={`font-semibold ${art.isActive !== false ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {art.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-2 border-t border-white/5 flex justify-between items-center bg-slate-950/40">
                  <span className="text-[10px] text-slate-500">
                    Tags: {art.tags?.length ? art.tags.join(', ') : 'None'}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditClick(art)}
                      className="p-2 bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 rounded-lg hover:bg-indigo-600/50 transition cursor-pointer"
                      title="Edit Article"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(art._id)}
                      className="p-2 bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-600/50 transition cursor-pointer"
                      title="Delete Article"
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

      <Footer />
    </div>
  );
}