import { useEffect, useState, useRef, useCallback } from 'react';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from './Header';
import Footer from './Footer';

const AdminDeleteProblem = () => {
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalProblems, setTotalProblems] = useState(0);

  // Filters
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('all');
  const [stage, setStage] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const abortControllerRef = useRef(null);
  const isFetchingRef = useRef(false);

  /* ───────────────────────────── */
  /* 🔥 FETCH PROBLEMS API */

  const fetchProblems = useCallback(async (currentPage, resetList = false) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;
    setLoading(true);

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const queryParams = new URLSearchParams({
        page: currentPage,
        limit: 20,
        sort: 'number'
      });

      if (difficulty !== 'all') queryParams.append('difficulty', difficulty);
      if (stage !== 'all') queryParams.append('stage', stage);
      if (statusFilter !== 'all') queryParams.append('status', statusFilter);
      if (search.trim()) queryParams.append('search', search.trim());

      const { data } = await axiosClient.get(
        `/problem/getAllProblem?${queryParams.toString()}`,
        { signal: controller.signal }
      );

      const newProblems = data.problems || [];

      setProblems(prev => {
        if (resetList) return newProblems;
        const map = new Map(prev.map(p => [p._id, p]));
        newProblems.forEach(p => map.set(p._id, p));
        return Array.from(map.values());
      });

      setTotalProblems(data.totalProblems || 0);
      setHasMore(currentPage < data.totalPages);
      setError(null);
    } catch (err) {
      if (err.name !== 'CanceledError') {
        console.error('Fetch Problem Error:', err);
        setError(err.response?.data?.message || 'Failed to fetch problems');
      }
    } finally {
      setLoading(false);
      setInitialLoading(false);
      isFetchingRef.current = false;
    }
  }, [difficulty, stage, statusFilter, search]);

  /* ───────────────────────────── */
  /* 🔄 FILTER & QUERY RESETS */

  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchProblems(1, true);
  }, [fetchProblems]);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && !isFetchingRef.current) {
      setPage(prev => {
        const nextPage = prev + 1;
        fetchProblems(nextPage, false);
        return nextPage;
      });
    }
  }, [loading, hasMore, fetchProblems]);

  /* ───────────────────────────── */
  /* 👁️ INTERSECTION OBSERVER */

  const observer = useRef();
  const lastRowRef = useCallback((node) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore) {
        loadMore();
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore, loadMore]);

  /* ───────────────────────────── */
  /* 🗑️ CASCADE DELETE PROBLEM */

  const handleDelete = async (id, title, problemNum) => {
    const confirmation = window.confirm(
      `Are you sure you want to delete Problem #${problemNum || ''} "${title}"?\n\nThis will permanently remove the problem and cascade-delete its submissions & unlocked records.`
    );
    if (!confirmation) return;

    setDeletingId(id);

    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems(prev => prev.filter(p => p._id !== id));
      setTotalProblems(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Delete problem failed:', err);
      alert(err.response?.data?.message || 'Delete operation failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Header />

      <main className="flex-1 bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 py-10">
        <div className="container mx-auto px-6 max-w-7xl">
          {/* HEADER BAR */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-pink-400 to-purple-400">
                Manage & Delete Problems
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                Total problems in pool: <span className="font-semibold text-white">{totalProblems}</span>
              </p>
            </div>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-sm bg-white/10 hover:bg-white/20 text-white border-white/20"
            >
              Back
            </button>
          </div>

          {/* FILTER CONTROLS */}
          <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 mb-6 shadow-xl grid grid-cols-1 md:grid-cols-5 gap-4">
            <input
              type="text"
              placeholder="Search title, tag or #ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input input-sm bg-white/10 border-white/15 text-white w-full placeholder-slate-400"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="select select-sm bg-slate-800 border-white/15 text-white w-full"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="in_review">In Review</option>
              <option value="archived">Archived</option>
            </select>

            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="select select-sm bg-slate-800 border-white/15 text-white w-full"
            >
              <option value="all">All Difficulties</option>
              <option value="Basic">Basic</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>

            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="select select-sm bg-slate-800 border-white/15 text-white w-full"
            >
              <option value="all">All Stages (1-25)</option>
              {[...Array(25)].map((_, i) => (
                <option key={i + 1} value={i + 1}>Stage {i + 1}</option>
              ))}
            </select>

            <button
              onClick={() => {
                setSearch('');
                setStatusFilter('all');
                setDifficulty('all');
                setStage('all');
              }}
              className="btn btn-sm bg-white/10 hover:bg-white/20 text-slate-300 border-white/15"
            >
              Reset Filters
            </button>
          </div>

          {/* INITIAL LOADER */}
          {initialLoading ? (
            <div className="flex justify-center items-center h-64">
              <span className="loading loading-spinner loading-lg text-purple-400"></span>
            </div>
          ) : error && problems.length === 0 ? (
            <div className="bg-red-500/20 border border-red-500/40 rounded-xl p-4 text-center my-4">
              <p className="text-red-300 mb-2">{error}</p>
              <button
                onClick={() => fetchProblems(1, true)}
                className="btn btn-xs bg-red-600 hover:bg-red-500 text-white border-none"
              >
                Retry
              </button>
            </div>
          ) : (
            /* PROBLEMS TABLE */
            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md shadow-2xl">
              <table className="table w-full text-slate-200">
                <thead className="bg-white/10 text-slate-300 text-xs uppercase tracking-wider">
                  <tr>
                    <th>#ID</th>
                    <th>Title & Stage</th>
                    <th>Difficulty</th>
                    <th>Status & Judge Mode</th>
                    <th>Topic Tags</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {problems.map((problem, index) => {
                    const isLast = index === problems.length - 1;
                    const status = problem.status || 'published';

                    return (
                      <tr
                        key={problem._id}
                        ref={isLast ? lastRowRef : null}
                        className="hover:bg-white/5 transition"
                      >
                        {/* PROBLEM NUMBER */}
                        <td className="font-mono text-purple-300 font-bold">
                          #{problem.problemNumber || '—'}
                        </td>

                        {/* TITLE & STAGE */}
                        <td>
                          <div className="font-semibold text-white">{problem.title}</div>
                          <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                            <span className="badge badge-xs bg-purple-500/20 text-purple-300 border-purple-500/30">
                              Stage {problem.stage}
                            </span>
                            <span>•</span>
                            <span>{problem.points || 10} Points</span>
                          </div>
                        </td>

                        {/* DIFFICULTY */}
                        <td>
                          <span
                            className={`badge badge-sm font-semibold ${
                              problem.difficulty === 'Easy'
                                ? 'badge-success text-white'
                                : problem.difficulty === 'Medium'
                                ? 'badge-warning text-slate-900'
                                : problem.difficulty === 'Hard'
                                ? 'badge-error text-white'
                                : 'badge-info text-white'
                            }`}
                          >
                            {problem.difficulty}
                          </span>
                        </td>

                        {/* PUBLICATION STATUS & ARENA READINESS */}
                        <td>
                          <div className="flex flex-col gap-1 items-start">
                            <span
                              className={`badge badge-xs font-semibold uppercase tracking-wider ${
                                status === 'published'
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                  : status === 'in_review'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                  : status === 'draft'
                                  ? 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                  : 'bg-slate-700 text-slate-400 border-slate-600'
                              }`}
                            >
                              {status === 'published'
                                ? '● Published'
                                : status === 'in_review'
                                ? '● In Review'
                                : status === 'draft'
                                ? '○ Draft (Skipped)'
                                : '○ Archived'}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {problem.isBattleReady ? '⚔️ Arena Ready' : '🔒 Matchmaking Off'}
                            </span>
                          </div>
                        </td>

                        {/* TOPIC TAGS */}
                        <td>
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {(Array.isArray(problem.tags) ? problem.tags : [problem.tags])
                              .slice(0, 3)
                              .map((tag, tIdx) => (
                                <span
                                  key={tIdx}
                                  className="badge badge-xs bg-white/10 text-slate-300 border-white/15"
                                >
                                  {tag}
                                </span>
                              ))}
                            {Array.isArray(problem.tags) && problem.tags.length > 3 && (
                              <span className="text-[10px] text-slate-400">
                                +{problem.tags.length - 3}
                              </span>
                            )}
                          </div>
                        </td>

                        {/* DELETE ACTION */}
                        <td>
                          <button
                            type="button"
                            onClick={() => handleDelete(problem._id, problem.title, problem.problemNumber)}
                            disabled={deletingId === problem._id}
                            className="btn btn-xs bg-red-600/80 hover:bg-red-600 text-white border-none shadow-md transition disabled:opacity-50"
                          >
                            {deletingId === problem._id ? (
                              <span className="loading loading-spinner loading-xs"></span>
                            ) : (
                              'Delete'
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {problems.length === 0 && !loading && (
                <div className="text-center py-12 text-slate-400">
                  No problems found matching the selected filters.
                </div>
              )}
            </div>
          )}

          {/* INFINITE SCROLL LOADING SPINNER */}
          {loading && !initialLoading && (
            <div className="flex justify-center py-6">
              <span className="loading loading-spinner text-purple-400"></span>
            </div>
          )}

          {/* END OF LIST NOTICE */}
          {!hasMore && problems.length > 0 && !loading && (
            <div className="text-center py-6 text-slate-500 text-xs uppercase tracking-widest">
              All problems loaded ({totalProblems})
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminDeleteProblem;