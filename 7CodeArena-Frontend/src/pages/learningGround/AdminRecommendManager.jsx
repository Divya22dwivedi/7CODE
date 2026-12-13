import React, { useState, useEffect } from 'react';
import {
  Trash2,
  Edit2,
  Plus,
  Save,
  X,
  Layers,
  User,
  ShieldCheck,
  Briefcase,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from '../../components/learningGround/Header';
import Footer from '../../components/learningGround/Footer';

const SECTION_TYPES = [
  { id: 'insights', label: 'Founder Insights' },
  { id: 'partners', label: 'Partnerships' },
  { id: 'accreditations', label: 'Accreditations & Government Recognition' },
  { id: 'team', label: 'Team Recognition & Voices' },
];

const INITIAL_FORM_STATE = {
  sectionType: 'insights',
  isActive: true,
  founder: {
    name: 'Saket Kumar (SKy)',
    role: 'Founder & CEO',
    tagline: '7CodeArena',
    image: '/founder.png',
    examBadge: {
      exam: 'NIMCET 2023',
      rank: 'AIR 399',
    },
    socials: {
      instagram: 'https://www.instagram.com/im_sa_ket/',
      linkedin: 'https://www.linkedin.com/in/saket-sky/',
      email: 'mailto:ceo@7codearena.com',
      topmate: 'https://topmate.io/ceo_7codearena/',
    },
    visions: [
      {
        icon: '🚀',
        title: 'A Global Developer Ecosystem',
        description: 'Building 7CodeArena where learning, competitive coding, esports-style battles, and career opportunities come together.',
      },
    ],
  },
  partners: [
    {
      name: 'Partnering Soon',
      category: 'Ecosystem Ally',
      logoUrl: '',
      isActive: false,
    },
  ],
  accreditations: [
    {
      title: 'Startup India Certificate',
      badgeText: 'DPIIT Recognized',
      description: 'Recognized under the Department for Promotion of Industry and Internal Trade.',
      imageUrl: '/startup-india-cert.png',
      statusText: 'Status: Active',
      verificationBadge: 'Verified',
    },
  ],
  teamMembers: [
    {
      name: '',
      position: '',
      employmentType: 'Full-Time',
      period: 'Jan 2024 - Present',
      image: '/team-1.png',
      feedback: '“Building scalable systems and robust architecture at 7CodeArena has been an incredible journey.”',
      socials: {
        github: '',
        instagram: '',
        linkedin: '',
        email: '',
      },
      displayOrder: 1,
    },
  ],
};

export default function AdminRecommendManager() {
  const navigate = useNavigate();

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(null);
  const [activeTab, setActiveTab] = useState('insights');
  const [formData, setFormData] = useState(INITIAL_FORM_STATE);

  /* ---------------- FETCH RECOMMENDATIONS ---------------- */
  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      const res = await axiosClient.get('/recommendations/getrecommendations?all=true');
      const list = res.data?.data || res.data || [];
      setRecommendations(list);
    } catch (err) {
      console.error('Failed to fetch recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const resetForm = () => {
    setIsEditing(null);
    setFormData(INITIAL_FORM_STATE);
    setActiveTab('insights');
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

    try {
      if (isEditing) {
        await axiosClient.put(`/recommendations/update/${isEditing}`, formData);
        alert('Recommendation section updated successfully 🚀');
      } else {
        await axiosClient.post('/recommendations/create', formData);
        alert('Recommendation section created successfully 🚀');
      }
      resetForm();
      fetchRecommendations();
    } catch (err) {
      console.error('Failed to save recommendation section:', err?.response?.data || err.message);
      alert(err?.response?.data?.message || 'Error occurred while saving recommendation');
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this recommendation record?')) return;
    try {
      await axiosClient.delete(`/recommendations/delete/${id}`);
      fetchRecommendations();
    } catch (err) {
      console.error('Failed to delete record:', err);
      alert('Delete failed');
    }
  };

  /* ---------------- EDIT PRE-FILL ---------------- */
  const handleEditClick = (rec) => {
    setIsEditing(rec._id);
    setFormData({
      ...INITIAL_FORM_STATE,
      ...rec,
      founder: {
        ...INITIAL_FORM_STATE.founder,
        ...(rec.founder || {}),
        examBadge: {
          ...INITIAL_FORM_STATE.founder.examBadge,
          ...(rec.founder?.examBadge || {}),
        },
        socials: {
          ...INITIAL_FORM_STATE.founder.socials,
          ...(rec.founder?.socials || {}),
        },
        visions: rec.founder?.visions?.length ? rec.founder.visions : INITIAL_FORM_STATE.founder.visions,
      },
      partners: rec.partners?.length ? rec.partners : INITIAL_FORM_STATE.partners,
      accreditations: rec.accreditations?.length ? rec.accreditations : INITIAL_FORM_STATE.accreditations,
      teamMembers: rec.teamMembers?.length ? rec.teamMembers : INITIAL_FORM_STATE.teamMembers,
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
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-teal-400 via-emerald-400 to-indigo-400 bg-clip-text text-transparent">
              Admin Recommend Manager
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Configure Founder Insights, Partner Logos, Legal Accreditations & Team Member Recognition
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
              {isEditing ? <Edit2 className="text-teal-400" size={22} /> : <Plus className="text-emerald-400" size={22} />}
              {isEditing ? 'Edit Recommendation Section' : 'Create Recommendation Section'}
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

          {/* Section Type Selector & Active Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6 bg-slate-950 p-4 rounded-xl border border-white/5">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Section Type *</label>
              <select
                value={formData.sectionType}
                onChange={(e) => setFormData((p) => ({ ...p, sectionType: e.target.value }))}
                className="w-full bg-slate-900 border border-white/10 rounded-lg p-2.5 text-sm focus:border-teal-500 outline-none"
              >
                {SECTION_TYPES.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.label} ({sec.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 pt-6">
              <input
                type="checkbox"
                id="isActive"
                checked={formData.isActive}
                onChange={(e) => setFormData((p) => ({ ...p, isActive: e.target.checked }))}
                className="w-5 h-5 accent-teal-500 cursor-pointer"
              />
              <label htmlFor="isActive" className="text-sm font-medium cursor-pointer">
                Publicly Active (Visible on Landing Page)
              </label>
            </div>
          </div>

          {/* Form Tabs for Data Sub-Sections */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-white/10 pb-3">
            {[
              { id: 'insights', label: 'Founder Insights', icon: User },
              { id: 'partners', label: 'Partnerships', icon: Layers },
              { id: 'accreditations', label: 'Accreditations', icon: ShieldCheck },
              { id: 'team', label: 'Team Members', icon: Briefcase },
            ].map(({ id, label, icon: Icon }) => (
              <button
                type="button"
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition ${
                  activeTab === id
                    ? 'bg-teal-600 text-white shadow-lg shadow-teal-600/30'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {/* TAB 1: FOUNDER INSIGHTS */}
          {activeTab === 'insights' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-teal-400 uppercase tracking-wider">Founder Profile Config</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Founder Name</label>
                  <input
                    value={formData.founder.name}
                    onChange={(e) => handleNestedChange('founder', 'name', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Role / Title</label>
                  <input
                    value={formData.founder.role}
                    onChange={(e) => handleNestedChange('founder', 'role', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Company Tagline</label>
                  <input
                    value={formData.founder.tagline}
                    onChange={(e) => handleNestedChange('founder', 'tagline', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Founder Image Path / URL</label>
                  <input
                    value={formData.founder.image}
                    onChange={(e) => handleNestedChange('founder', 'image', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Exam Badge (e.g. NIMCET 2023)</label>
                  <input
                    value={formData.founder.examBadge.exam}
                    onChange={(e) => handleDeepNestedChange('founder', 'examBadge', 'exam', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 block">Exam Rank (e.g. AIR 399)</label>
                  <input
                    value={formData.founder.examBadge.rank}
                    onChange={(e) => handleDeepNestedChange('founder', 'examBadge', 'rank', e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                  />
                </div>
              </div>

              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider pt-2">Founder Social Links</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  placeholder="Instagram URL"
                  value={formData.founder.socials.instagram}
                  onChange={(e) => handleDeepNestedChange('founder', 'socials', 'instagram', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
                <input
                  placeholder="LinkedIn URL"
                  value={formData.founder.socials.linkedin}
                  onChange={(e) => handleDeepNestedChange('founder', 'socials', 'linkedin', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
                <input
                  placeholder="Email Address"
                  value={formData.founder.socials.email}
                  onChange={(e) => handleDeepNestedChange('founder', 'socials', 'email', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
                <input
                  placeholder="Topmate Booking URL"
                  value={formData.founder.socials.topmate}
                  onChange={(e) => handleDeepNestedChange('founder', 'socials', 'topmate', e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-lg p-2.5 text-sm outline-none"
                />
              </div>

              {/* Visions */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-bold text-teal-400 uppercase tracking-wider">Founder Vision Items</label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        founder: {
                          ...p.founder,
                          visions: [...p.founder.visions, { icon: '🚀', title: '', description: '' }],
                        },
                      }))
                    }
                    className="text-xs bg-teal-600/30 text-teal-300 border border-teal-500/30 px-2 py-1 rounded hover:bg-teal-600/50"
                  >
                    + Add Vision
                  </button>
                </div>
                {formData.founder.visions.map((v, vIdx) => (
                  <div key={vIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 mb-3 space-y-2">
                    <div className="flex gap-2">
                      <input
                        placeholder="Icon (Emoji)"
                        value={v.icon}
                        onChange={(e) => {
                          const updated = [...formData.founder.visions];
                          updated[vIdx].icon = e.target.value;
                          setFormData((p) => ({ ...p, founder: { ...p.founder, visions: updated } }));
                        }}
                        className="w-20 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm text-center outline-none"
                      />
                      <input
                        placeholder="Vision Title"
                        value={v.title}
                        onChange={(e) => {
                          const updated = [...formData.founder.visions];
                          updated[vIdx].title = e.target.value;
                          setFormData((p) => ({ ...p, founder: { ...p.founder, visions: updated } }));
                        }}
                        className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((p) => ({
                            ...p,
                            founder: {
                              ...p.founder,
                              visions: p.founder.visions.filter((_, i) => i !== vIdx),
                            },
                          }))
                        }
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <textarea
                      placeholder="Vision Description..."
                      value={v.description}
                      onChange={(e) => {
                        const updated = [...formData.founder.visions];
                        updated[vIdx].description = e.target.value;
                        setFormData((p) => ({ ...p, founder: { ...p.founder, visions: updated } }));
                      }}
                      className="w-full bg-slate-900/60 border border-white/5 rounded-lg p-2 text-xs outline-none"
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: PARTNERSHIPS */}
          {activeTab === 'partners' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-teal-400 uppercase tracking-wider">Strategic & Ecosystem Partners</h3>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      partners: [...p.partners, { name: '', category: 'Ecosystem Ally', logoUrl: '', isActive: false }],
                    }))
                  }
                  className="text-xs bg-teal-600/30 text-teal-300 border border-teal-500/30 px-2 py-1 rounded hover:bg-teal-600/50"
                >
                  + Add Partner
                </button>
              </div>

              {formData.partners.map((part, pIdx) => (
                <div key={pIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 flex flex-col md:flex-row gap-3 items-center">
                  <input
                    placeholder="Partner Name"
                    value={part.name}
                    onChange={(e) => {
                      const updated = [...formData.partners];
                      updated[pIdx].name = e.target.value;
                      setFormData((p) => ({ ...p, partners: updated }));
                    }}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none w-full"
                  />
                  <input
                    placeholder="Category"
                    value={part.category}
                    onChange={(e) => {
                      const updated = [...formData.partners];
                      updated[pIdx].category = e.target.value;
                      setFormData((p) => ({ ...p, partners: updated }));
                    }}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none w-full"
                  />
                  <input
                    placeholder="Logo URL"
                    value={part.logoUrl}
                    onChange={(e) => {
                      const updated = [...formData.partners];
                      updated[pIdx].logoUrl = e.target.value;
                      setFormData((p) => ({ ...p, partners: updated }));
                    }}
                    className="flex-1 bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none w-full"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setFormData((p) => ({
                        ...p,
                        partners: p.partners.filter((_, i) => i !== pIdx),
                      }))
                    }
                    className="p-2 text-red-400 hover:bg-red-500/10 rounded"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: ACCREDITATIONS */}
          {activeTab === 'accreditations' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-teal-400 uppercase tracking-wider">Legal & Government Recognitions</h3>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      accreditations: [
                        ...p.accreditations,
                        { title: '', badgeText: '', description: '', imageUrl: '', statusText: 'Status: Active', verificationBadge: 'Verified' },
                      ],
                    }))
                  }
                  className="text-xs bg-teal-600/30 text-teal-300 border border-teal-500/30 px-2 py-1 rounded hover:bg-teal-600/50"
                >
                  + Add Accreditation
                </button>
              </div>

              {formData.accreditations.map((acc, aIdx) => (
                <div key={aIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-semibold">Accreditation #{aIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          accreditations: p.accreditations.filter((_, i) => i !== aIdx),
                        }))
                      }
                      className="p-1 text-red-400 hover:bg-red-500/10 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      placeholder="Title (e.g. Startup India Certificate)"
                      value={acc.title}
                      onChange={(e) => {
                        const updated = [...formData.accreditations];
                        updated[aIdx].title = e.target.value;
                        setFormData((p) => ({ ...p, accreditations: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <input
                      placeholder="Badge Text (e.g. DPIIT Recognized)"
                      value={acc.badgeText}
                      onChange={(e) => {
                        const updated = [...formData.accreditations];
                        updated[aIdx].badgeText = e.target.value;
                        setFormData((p) => ({ ...p, accreditations: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <input
                      placeholder="Image Asset Path (e.g. /startup-india-cert.png)"
                      value={acc.imageUrl}
                      onChange={(e) => {
                        const updated = [...formData.accreditations];
                        updated[aIdx].imageUrl = e.target.value;
                        setFormData((p) => ({ ...p, accreditations: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <input
                      placeholder="Status Text (e.g. Status: Active)"
                      value={acc.statusText}
                      onChange={(e) => {
                        const updated = [...formData.accreditations];
                        updated[aIdx].statusText = e.target.value;
                        setFormData((p) => ({ ...p, accreditations: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                  </div>
                  <textarea
                    placeholder="Short description..."
                    value={acc.description}
                    onChange={(e) => {
                      const updated = [...formData.accreditations];
                      updated[aIdx].description = e.target.value;
                      setFormData((p) => ({ ...p, accreditations: updated }));
                    }}
                    className="w-full bg-slate-900/60 border border-white/5 rounded-lg p-2 text-xs outline-none"
                    rows={2}
                  />
                </div>
              ))}
            </div>
          )}

          {/* TAB 4: TEAM MEMBERS */}
          {activeTab === 'team' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-bold text-teal-400 uppercase tracking-wider">Team Member Voices & Culture</h3>
                <button
                  type="button"
                  onClick={() =>
                    setFormData((p) => ({
                      ...p,
                      teamMembers: [
                        ...p.teamMembers,
                        {
                          name: '',
                          position: '',
                          employmentType: 'Full-Time',
                          period: 'Jan 2024 - Present',
                          image: '/team-1.png',
                          feedback: '',
                          socials: { github: '', instagram: '', linkedin: '', email: '' },
                          displayOrder: p.teamMembers.length + 1,
                        },
                      ],
                    }))
                  }
                  className="text-xs bg-teal-600/30 text-teal-300 border border-teal-500/30 px-2 py-1 rounded hover:bg-teal-600/50"
                >
                  + Add Team Member
                </button>
              </div>

              {formData.teamMembers.map((member, mIdx) => (
                <div key={mIdx} className="bg-slate-950 p-4 rounded-xl border border-white/5 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-semibold">Team Member #{mIdx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          teamMembers: p.teamMembers.filter((_, i) => i !== mIdx),
                        }))
                      }
                      className="p-1 text-red-400 hover:bg-red-500/10 rounded"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <input
                      placeholder="Name"
                      value={member.name}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].name = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <input
                      placeholder="Position (e.g. Lead Developer)"
                      value={member.position}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].position = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <select
                      value={member.employmentType}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].employmentType = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Intern">Intern</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <input
                      placeholder="Period (e.g. Jan 2024 - Present)"
                      value={member.period}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].period = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                    <input
                      placeholder="Avatar Image Path (/team-1.png)"
                      value={member.image}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].image = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/10 rounded-lg p-2 text-sm outline-none"
                    />
                  </div>

                  <textarea
                    placeholder="Feedback quote..."
                    value={member.feedback}
                    onChange={(e) => {
                      const updated = [...formData.teamMembers];
                      updated[mIdx].feedback = e.target.value;
                      setFormData((p) => ({ ...p, teamMembers: updated }));
                    }}
                    className="w-full bg-slate-900/60 border border-white/5 rounded-lg p-2 text-xs outline-none"
                    rows={2}
                  />

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
                    <input
                      placeholder="GitHub URL"
                      value={member.socials?.github || ''}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].socials.github = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/5 rounded p-1.5 text-xs outline-none"
                    />
                    <input
                      placeholder="Instagram URL"
                      value={member.socials?.instagram || ''}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].socials.instagram = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/5 rounded p-1.5 text-xs outline-none"
                    />
                    <input
                      placeholder="LinkedIn URL"
                      value={member.socials?.linkedin || ''}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].socials.linkedin = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/5 rounded p-1.5 text-xs outline-none"
                    />
                    <input
                      placeholder="Email Address"
                      value={member.socials?.email || ''}
                      onChange={(e) => {
                        const updated = [...formData.teamMembers];
                        updated[mIdx].socials.email = e.target.value;
                        setFormData((p) => ({ ...p, teamMembers: updated }));
                      }}
                      className="bg-slate-900 border border-white/5 rounded p-1.5 text-xs outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Form Actions */}
          <div className="mt-8 pt-5 border-t border-white/10 flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-teal-600 via-emerald-600 to-indigo-600 hover:from-teal-500 hover:to-indigo-500 text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-teal-600/30 transition cursor-pointer"
            >
              <Save size={18} /> {isEditing ? 'Save & Update Section' : 'Publish Section'}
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

        {/* Existing Recommendations Listing Catalog */}
        <div className="mb-6 flex justify-between items-center">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <Layers className="text-teal-400" size={20} />
            Published Recommendation Sections ({recommendations.length})
          </h3>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">Loading catalog...</div>
        ) : recommendations.length === 0 ? (
          <div className="text-center py-12 text-slate-500 bg-slate-900/40 rounded-2xl border border-white/5">
            No recommendation sections found. Create one above to initialize.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((rec) => (
              <div
                key={rec._id}
                className="bg-slate-900/90 border border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-teal-500/50 transition-all shadow-xl"
              >
                <div className="p-4">
                  <div className="flex justify-between items-start gap-2">
                    <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-teal-500/20 text-teal-300 uppercase tracking-wider">
                      {rec.sectionType}
                    </span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${rec.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                      {rec.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-white mt-3">
                    {rec.sectionType === 'insights' && (rec.founder?.name || 'Founder Insights')}
                    {rec.sectionType === 'partners' && `Partners (${rec.partners?.length || 0})`}
                    {rec.sectionType === 'accreditations' && `Accreditations (${rec.accreditations?.length || 0})`}
                    {rec.sectionType === 'team' && `Team Members (${rec.teamMembers?.length || 0})`}
                  </h3>

                  <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                    {rec.sectionType === 'insights' && `Role: ${rec.founder?.role} | ${rec.founder?.tagline}`}
                    {rec.sectionType === 'partners' && rec.partners?.map((p) => p.name).join(', ')}
                    {rec.sectionType === 'accreditations' && rec.accreditations?.map((a) => a.title).join(', ')}
                    {rec.sectionType === 'team' && rec.teamMembers?.map((t) => t.name).join(', ')}
                  </p>
                </div>

                <div className="p-4 pt-2 border-t border-white/5 flex justify-end gap-2 bg-slate-950/40">
                  <button
                    onClick={() => handleEditClick(rec)}
                    className="p-2 bg-teal-600/30 text-teal-300 border border-teal-500/30 rounded-lg hover:bg-teal-600/50 transition cursor-pointer"
                    title="Edit Record"
                  >
                    <Edit2 size={15} />
                  </button>
                  <button
                    onClick={() => handleDelete(rec._id)}
                    className="p-2 bg-rose-600/30 text-rose-300 border border-rose-500/30 rounded-lg hover:bg-rose-600/50 transition cursor-pointer"
                    title="Delete Record"
                  >
                    <Trash2 size={15} />
                  </button>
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