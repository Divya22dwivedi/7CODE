import { useEffect, useState, useRef, useCallback } from 'react';
import axiosClient from '../../utils/axiosClient';
import { NavLink, useNavigate } from 'react-router';

import Header from './Header';
import Footer from './Footer';

const AdminVideo = () => {
  const navigate = useNavigate();

  const [problems, setProblems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const observer = useRef();

  /* ───────────────────────────── */
  /* 🔥 FETCH */

  const fetchProblems = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    try {
      const { data } = await axiosClient.get(
        `/problem/getAllProblem?page=${page}&limit=20`
      );

      const newProblems = data.problems || [];

      // 🔥 deduplicate
      setProblems(prev => {
        const map = new Map(prev.map(p => [p._id, p]));
        newProblems.forEach(p => map.set(p._id, p));
        return Array.from(map.values());
      });

      setHasMore(page < data.totalPages);
      setError(null);

    } catch (err) {
      console.error(err);
      setError('Failed to fetch problems');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [page, hasMore, loading]);

  useEffect(() => {
    fetchProblems();
  }, [fetchProblems]);

  /* ───────────────────────────── */
  /* 🔥 OBSERVER */

  const lastRowRef = useCallback(node => {
    if (loading) return;

    if (observer.current) observer.current.disconnect();

    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        setPage(prev => prev + 1);
      }
    });

    if (node) observer.current.observe(node);
  }, [loading, hasMore]);

  /* ───────────────────────────── */
  /* 🔥 DELETE VIDEO */

  const handleDelete = async (problemId) => {
    if (!window.confirm('Delete video for this problem?')) return;

    setDeletingId(problemId);

    try {
      await axiosClient.delete(`/video/delete/${problemId}`);

      // 🔥 IMPORTANT: Don't remove problem — just reflect state
      setProblems(prev =>
        prev.map(p =>
          p._id === problemId ? { ...p, hasVideo: false } : p
        )
      );

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  /* ───────────────────────────── */
  /* 🔥 LOADING */

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  /* ───────────────────────────── */
  /* 🔥 ERROR */

  if (error && problems.length === 0) {
    return (
      <div className="alert alert-error shadow-lg my-4">
        <span>{error}</span>
        <button onClick={fetchProblems} className="btn btn-sm ml-4">
          Retry
        </button>
      </div>
    );
  }

  /* ───────────────────────────── */
  /* 🚀 UI */

  return (
  <div className="min-h-screen flex flex-col">

    {/* 🔹 HEADER */}
    <Header />

    {/* 🔹 MAIN WITH GRADIENT */}
    <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">

      <div className="container mx-auto p-6">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Video Upload & Delete</h1>
          <button
            onClick={() => navigate(-1)}
            className="btn btn-sm bg-white/10 text-white border border-white/20 hover:bg-white/20"
          >
            Back
          </button>
        </div>

        {/* TABLE */}
        <div className="overflow-x-auto rounded-xl border border-white/20 bg-white/10 backdrop-blur-lg shadow-xl">
          <table className="table w-full text-white">

            <thead className="bg-white/10 text-gray-300">
              <tr>
                <th>#</th>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Tags</th>
                <th>Upload</th>
                <th>Delete</th>
              </tr>
            </thead>

            <tbody>
              {problems.map((problem, index) => {
                const isLast = index === problems.length - 1;

                return (
                  <tr
                    key={problem._id}
                    ref={isLast ? lastRowRef : null}
                    className="hover:bg-white/10 transition"
                  >
                    <th>{index + 1}</th>

                    <td>{problem.title}</td>

                    {/* DIFFICULTY */}
                    <td>
                      <span
                        className={`badge ${
                          problem.difficulty === 'Easy'
                            ? 'badge-success'
                            : problem.difficulty === 'Medium'
                            ? 'badge-warning'
                            : 'badge-error'
                        }`}
                      >
                        {problem.difficulty}
                      </span>
                    </td>

                    {/* TAG */}
                    <td>
                      <span className="badge badge-outline text-white border-white/30">
                        {problem.tags}
                      </span>
                    </td>

                    {/* UPLOAD */}
                    <td>
                      <NavLink
                        to={`/admin/video/upload/${problem._id}`}
                        className="btn btn-sm bg-blue-600 text-white hover:scale-105 transition"
                      >
                        Upload
                      </NavLink>
                    </td>

                    {/* DELETE */}
                    <td>
                      <button
                        onClick={() => handleDelete(problem._id)}
                        disabled={deletingId === problem._id}
                        className="btn btn-sm btn-error hover:scale-105 transition"
                      >
                        {deletingId === problem._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex justify-center py-4">
            <span className="loading loading-spinner"></span>
          </div>
        )}

        {/* END */}
        {!hasMore && (
          <div className="text-center py-4 text-gray-400 text-sm">
            No more problems
          </div>
        )}

      </div>
    </div>

    {/* 🔹 FOOTER */}
    <Footer />

  </div>
);
};

export default AdminVideo;