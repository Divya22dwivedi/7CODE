import { useCallback, useEffect, useState } from 'react';
import { NavLink, useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import {
  BookOpen,
  Code2,
  Edit3,
  Trash2,
  Search,
  Settings,
  Unlink,
  CheckCircle2,
  FileUp,
} from 'lucide-react';

import AdminCertifyLayout from '../../components/learningGround/certify/AdminCertifyLayout';
import {
  TrackMCQForm,
  TrackCodingForm,
} from '../../components/learningGround/certify/TrackQuestionForms';
import TrackPdfImportPanel from '../../components/learningGround/certify/TrackPdfImportPanel';
import axiosClient from '../../utils/axiosClient';

const AdminCertifyTrackQuestions = () => {
  const { trackId: paramTrackId } = useParams();
  const navigate = useNavigate();

  const [tracks, setTracks] = useState([]);
  const [selectedTrackId, setSelectedTrackId] = useState(paramTrackId || '');
  const [activeTrack, setActiveTrack] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [globalLinked, setGlobalLinked] = useState({ mcqs: [], problems: [] });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formTab, setFormTab] = useState('MCQ');
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [kindFilter, setKindFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (paramTrackId) {
      setSelectedTrackId(paramTrackId);
    }
  }, [paramTrackId]);

  useEffect(() => {
    let active = true;
    const loadTrackList = async () => {
      try {
        const { data } = await axiosClient.get('/certify/admin/tracks');
        if (!active) return;
        const list = data.tracks || [];
        setTracks(list);
        if (!paramTrackId && list.length > 0) {
          setSelectedTrackId(list[0]._id);
        } else if (list.length === 0) {
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          toast.error(err.response?.data?.message || 'Failed to load tracks');
          setLoading(false);
        }
      }
    };
    loadTrackList();
    return () => {
      active = false;
    };
  }, [paramTrackId]);

  const loadTrackQuestions = useCallback(async (idToLoad) => {
    if (!idToLoad) return;
    setLoading(true);
    try {
      const { data } = await axiosClient.get(`/certify/admin/tracks/${idToLoad}/questions`);
      setActiveTrack(data.track);
      setQuestions(data.questions || []);
      setGlobalLinked(data.globalLinked || { mcqs: [], problems: [] });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load track questions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTrackId) {
      loadTrackQuestions(selectedTrackId);
    }
  }, [selectedTrackId, loadTrackQuestions]);

  const handleTrackSwitch = (nextId) => {
    setEditingQuestion(null);
    setSelectedTrackId(nextId);
    navigate(`/admin/certify/tracks/${nextId}/questions`);
  };

  const handleSaveQuestion = async (payload) => {
    if (!selectedTrackId) return false;
    setSaving(true);
    try {
      if (editingQuestion) {
        await axiosClient.put(`/certify/admin/questions/${editingQuestion._id}`, payload);
        toast.success('Question updated!');
        setEditingQuestion(null);
      } else {
        await axiosClient.post(`/certify/admin/tracks/${selectedTrackId}/questions`, payload);
        toast.success('Question added to track!');
      }
      await loadTrackQuestions(selectedTrackId);
      return true;
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save question');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (q) => {
    const label = q.kind === 'MCQ' ? q.question : q.title;
    if (!window.confirm(`Remove "${label.slice(0, 60)}" from this track?`)) return;

    try {
      await axiosClient.delete(`/certify/admin/questions/${q._id}`);
      toast.success('Question removed from track');
      if (editingQuestion?._id === q._id) setEditingQuestion(null);
      await loadTrackQuestions(selectedTrackId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to remove question');
    }
  };

  const handleToggleActive = async (q) => {
    try {
      await axiosClient.put(`/certify/admin/questions/${q._id}`, {
        isActive: !q.isActive,
      });
      toast.success(q.isActive ? 'Question disabled' : 'Question enabled');
      await loadTrackQuestions(selectedTrackId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleUnlinkGlobal = async (type, questionId) => {
    if (!window.confirm('Unlink this question from the track?')) return;
    try {
      await axiosClient.delete(`/certify/admin/tracks/${selectedTrackId}/unlink-question`, {
        data: { type, questionId },
      });
      toast.success('Question unlinked from track');
      await loadTrackQuestions(selectedTrackId);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to unlink question');
    }
  };

  const filteredQuestions = questions.filter((q) => {
    if (kindFilter !== 'ALL' && q.kind !== kindFilter) return false;
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      q.question?.toLowerCase().includes(term) ||
      q.title?.toLowerCase().includes(term) ||
      q.difficulty?.toLowerCase().includes(term)
    );
  });

  const mcqCount = questions.filter((q) => q.kind === 'MCQ' && q.isActive).length;
  const codingCount = questions.filter((q) => q.kind === 'CODING' && q.isActive).length;

  return (
    <AdminCertifyLayout
      title="Track Questions Manager"
      subtitle="Open any track (Python, Java, MongoDB, DSA, React...) to add, edit, or remove questions"
    >
      {/* Track Selector & Summary Bar */}
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-bold uppercase tracking-wider text-gray-300">
            Selected Track:
          </label>
          <select
            value={selectedTrackId}
            onChange={(e) => handleTrackSwitch(e.target.value)}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-white/25 text-sm font-semibold text-white min-w-[260px]"
          >
            {tracks.map((t) => (
              <option key={t._id} value={t._id}>
                {t.title} ({t.category} • {t.level})
              </option>
            ))}
          </select>
        </div>

        {activeTrack && (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-3 py-1.5 rounded-lg bg-blue-500/20 text-blue-200 font-semibold">
              Dedicated MCQs: {mcqCount} (Exam Target: {activeTrack.mcqConfig?.count || 0})
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/20 text-emerald-200 font-semibold">
              Dedicated Coding: {codingCount} (Exam Target: {activeTrack.dsaConfig?.count || 0})
            </span>
            <NavLink
              to={`/admin/certify/update/${activeTrack._id}`}
              className="btn btn-ghost btn-xs text-gray-200 border border-white/20 gap-1"
            >
              <Settings size={13} /> Track Rules
            </NavLink>
          </div>
        )}
      </div>

      {tracks.length === 0 ? (
        <div className="bg-white/10 border border-white/20 rounded-2xl p-10 text-center">
          <p className="text-gray-300 mb-4">No certification tracks created yet.</p>
          <NavLink to="/admin/certify/create" className="btn btn-success btn-sm">
            + Create First Track
          </NavLink>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Add / Edit Question Box */}
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-b border-white/15 pb-4">
              <h2 className="text-lg font-bold text-white">
                {editingQuestion
                  ? `Editing ${editingQuestion.kind} Question`
                  : `Add Question to "${activeTrack?.title || 'Track'}"`}
              </h2>

              {!editingQuestion && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setFormTab('MCQ')}
                    className={`btn btn-sm gap-1.5 ${
                      formTab === 'MCQ'
                        ? 'btn-primary'
                        : 'btn-ghost text-gray-300 border border-white/20'
                    }`}
                  >
                    <BookOpen size={15} /> + Add MCQ
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormTab('CODING')}
                    className={`btn btn-sm gap-1.5 ${
                      formTab === 'CODING'
                        ? 'btn-primary'
                        : 'btn-ghost text-gray-300 border border-white/20'
                    }`}
                  >
                    <Code2 size={15} /> + Add Coding Question
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormTab('PDF')}
                    className={`btn btn-sm gap-1.5 ${
                      formTab === 'PDF'
                        ? 'btn-info'
                        : 'btn-ghost text-gray-300 border border-white/20'
                    }`}
                  >
                    <FileUp size={15} /> Upload PDF (MCQ / Coding)
                  </button>
                </div>
              )}
            </div>

            {editingQuestion ? (
              editingQuestion.kind === 'MCQ' ? (
                <TrackMCQForm
                  key={editingQuestion._id}
                  editingQuestion={editingQuestion}
                  saving={saving}
                  onSave={handleSaveQuestion}
                  onCancelEdit={() => setEditingQuestion(null)}
                />
              ) : (
                <TrackCodingForm
                  key={editingQuestion._id}
                  editingQuestion={editingQuestion}
                  saving={saving}
                  onSave={handleSaveQuestion}
                  onCancelEdit={() => setEditingQuestion(null)}
                />
              )
            ) : formTab === 'PDF' ? (
              <TrackPdfImportPanel
                key={selectedTrackId}
                trackId={selectedTrackId}
                trackTitle={activeTrack?.title || 'Track'}
                onImported={() => loadTrackQuestions(selectedTrackId)}
              />
            ) : formTab === 'MCQ' ? (
              <TrackMCQForm
                key="new-mcq"
                editingQuestion={null}
                saving={saving}
                onSave={handleSaveQuestion}
                onCancelEdit={() => setEditingQuestion(null)}
              />
            ) : (
              <TrackCodingForm
                key="new-coding"
                editingQuestion={null}
                saving={saving}
                onSave={handleSaveQuestion}
                onCancelEdit={() => setEditingQuestion(null)}
              />
            )}
          </div>

          {/* Dedicated Questions List */}
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-lg font-bold text-white">
                Questions in This Track ({filteredQuestions.length})
              </h2>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search
                    size={14}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search questions..."
                    className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900/70 border border-white/20 text-xs text-white"
                  />
                </div>

                <select
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value)}
                  className="px-3 py-1.5 rounded-lg bg-slate-900/70 border border-white/20 text-xs text-white"
                >
                  <option value="ALL">All Types</option>
                  <option value="MCQ">MCQ Only</option>
                  <option value="CODING">Coding Only</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-sm text-gray-300">Loading questions...</div>
            ) : filteredQuestions.length === 0 ? (
              <div className="text-sm text-gray-300 bg-slate-900/40 border border-white/10 rounded-xl p-6 text-center">
                No dedicated questions in this track yet. Use the form above to add MCQs or Coding
                questions!
              </div>
            ) : (
              <div className="space-y-3">
                {filteredQuestions.map((q) => (
                  <div
                    key={q._id}
                    className="bg-slate-900/60 border border-white/15 rounded-xl p-4 flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            q.kind === 'MCQ'
                              ? 'bg-blue-500/20 text-blue-300'
                              : 'bg-emerald-500/20 text-emerald-300'
                          }`}
                        >
                          {q.kind}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white/10 text-gray-200">
                          {q.difficulty}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200">
                          {q.points} pts
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded font-semibold ${
                            q.isActive
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-gray-500/30 text-gray-400'
                          }`}
                        >
                          {q.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </div>

                      <h3 className="text-sm md:text-base font-semibold text-white">
                        {q.kind === 'MCQ' ? q.question : q.title}
                      </h3>

                      {q.kind === 'MCQ' && q.options?.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                          {q.options.map((opt, idx) => {
                            const isAns = q.correctAnswer?.includes(idx);
                            return (
                              <div
                                key={idx}
                                className={`px-2.5 py-1 rounded flex items-center gap-1.5 ${
                                  isAns
                                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-white/5 text-gray-300'
                                }`}
                              >
                                {isAns && <CheckCircle2 size={12} className="shrink-0" />}
                                <span>{opt}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {q.kind === 'CODING' && (
                        <div className="text-xs text-gray-300">
                          Languages: {(q.allowedLanguages || []).join(', ')} • Sample Cases:{' '}
                          {q.visibleTestCases?.length || 0} • Hidden Cases:{' '}
                          {q.hiddenTestCases?.length || 0}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleActive(q)}
                        className="btn btn-ghost btn-xs border border-white/20 text-gray-200"
                      >
                        {q.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingQuestion(q);
                          setFormTab(q.kind);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="btn btn-warning btn-xs gap-1"
                      >
                        <Edit3 size={12} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q)}
                        className="btn btn-error btn-xs gap-1"
                      >
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Linked Global Questions (if any) */}
          {(globalLinked.mcqs.length > 0 || globalLinked.problems.length > 0) && (
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 space-y-4">
              <h2 className="text-base font-bold text-white">
                Linked Global Question Bank Items
              </h2>
              <div className="space-y-2">
                {globalLinked.mcqs.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between gap-3 bg-slate-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-xs"
                  >
                    <span>
                      <strong className="text-blue-300">[Global MCQ • {m.category}]</strong>{' '}
                      {m.question}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUnlinkGlobal('MCQ', m._id)}
                      className="btn btn-error btn-xs gap-1 shrink-0"
                    >
                      <Unlink size={12} /> Remove
                    </button>
                  </div>
                ))}
                {globalLinked.problems.map((p) => (
                  <div
                    key={p._id}
                    className="flex items-center justify-between gap-3 bg-slate-900/50 border border-white/10 rounded-lg px-4 py-2.5 text-xs"
                  >
                    <span>
                      <strong className="text-emerald-300">[Global Coding]</strong> {p.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleUnlinkGlobal('CODING', p._id)}
                      className="btn btn-error btn-xs gap-1 shrink-0"
                    >
                      <Unlink size={12} /> Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </AdminCertifyLayout>
  );
};

export default AdminCertifyTrackQuestions;
