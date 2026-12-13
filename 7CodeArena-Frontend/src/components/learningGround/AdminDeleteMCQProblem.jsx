import { useEffect, useState, useRef, useCallback } from 'react';
import axiosClient from '../../utils/axiosClient';
import { useNavigate } from 'react-router';

import Header from './Header';
import Footer from './Footer';

const AdminManageMCQProblem = () => {
  const navigate = useNavigate();

  const [mcqs, setMcqs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const abortControllerRef = useRef(null);

  /* ───────────────────────────── */
  /* 🔥 FETCH MCQs */

  const fetchMCQs = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);

    // cancel previous request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const { data } = await axiosClient.get(
        `/mcq/getAllMCQProblem?page=${page}&limit=20`,
        { signal: controller.signal }
      );

      const newMCQs = data.mcqs || [];

      // 🔥 deduplicate
      setMcqs(prev => {
        const map = new Map(prev.map(m => [m._id, m]));
        newMCQs.forEach(m => map.set(m._id, m));
        return Array.from(map.values());
      });

      setHasMore(page < data.totalPages);
      setError(null);

    } catch (err) {
      if (err.name !== "CanceledError") {
        console.error(err);
        setError('Failed to fetch MCQs');
      }
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  }, [page, hasMore, loading]);

  /* ───────────────────────────── */
  /* 🔥 PAGE CHANGE */

  useEffect(() => {
    fetchMCQs();
  }, [fetchMCQs]);

  /* ───────────────────────────── */
  /* 🔥 OBSERVER */

  const observer = useRef();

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
  /* 🔥 DELETE */

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this MCQ?')) return;

    setDeletingId(id);

    try {
      await axiosClient.delete(`/mcq/delete/${id}`);

      // 🔥 optimistic UI
      setMcqs(prev => prev.filter(m => m._id !== id));

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  /* ───────────────────────────── */
  /* 🔥 RETRY */

  const handleRetry = () => {
    setError(null);
    fetchMCQs();
  };

  /* ───────────────────────────── */
  /* 🔥 INITIAL LOADER */

  if (initialLoading) {
    return (
      <div className="flex flex-col min-h-screen justify-between bg-slate-900 text-white">
        <Header />
        <div className="flex justify-center items-center flex-1">
          <div className="text-center space-y-2">
            <span className="loading loading-spinner loading-lg text-purple-400"></span>
            <p className="text-sm text-slate-400 font-medium">Loading question repository...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* ───────────────────────────── */
  /* 🔥 ERROR UI */

  if (error && mcqs.length === 0) {
    return (
      <div className="flex flex-col min-h-screen justify-between bg-slate-900 text-white">
        <Header />
        <div className="flex justify-center items-center flex-1 p-6">
          <div className="alert alert-error shadow-lg max-w-md flex justify-between">
            <span>{error}</span>
            <button onClick={handleRetry} className="btn btn-sm btn-ghost border border-white/20">
              Retry
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  /* ───────────────────────────── */
  /* 🚀 UI */

  return (
    <div className="min-h-screen flex flex-col">

      {/* 🔹 HEADER */}
      <Header />

      {/* 🔹 MAIN */}
      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">

        <div className="container mx-auto p-6">

          {/* HEADER */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Manage MCQ Problems</h1>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-sm bg-white/10 text-white border border-white/20 hover:bg-white/20"
            >
              Back
            </button>
          </div>

          {/* TABLE CONTAINER */}
          <div className="overflow-x-auto rounded-xl border border-white/20 bg-white/10 backdrop-blur-lg shadow-xl">
            <table className="table w-full text-white">

              <thead className="bg-white/10 text-gray-300">
                <tr>
                  <th className="w-16">#</th>
                  <th>Question</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th className="text-center w-48">Actions</th>
                </tr>
              </thead>

              <tbody>
                {mcqs.map((mcq, index) => {
                  const isLast = index === mcqs.length - 1;

                  return (
                    <tr
                      key={mcq._id}
                      ref={isLast ? lastRowRef : null}
                      className="hover:bg-white/10 transition"
                    >
                      <th>{index + 1}</th>

                      {/* QUESTION */}
                      <td className="max-w-xs truncate font-medium">
                        {mcq.question}
                      </td>

                      {/* CATEGORY */}
                      <td>
                        <span className="badge badge-outline text-white border-white/30">
                          {mcq.category}
                        </span>
                      </td>

                      {/* DIFFICULTY */}
                      <td>
                        <span
                          className={`badge ${
                            mcq.difficulty === 'Basic'
                              ? 'badge-info'
                              : mcq.difficulty === 'Easy'
                              ? 'badge-success'
                              : mcq.difficulty === 'Medium'
                              ? 'badge-warning'
                              : mcq.difficulty === 'Hard'
                              ? 'badge-error'
                              : 'badge-neutral'
                          } text-xs font-semibold`}
                        >
                          {mcq.difficulty}
                        </span>
                      </td>

                      {/* ACTIONS */}
                      <td>
                        <div className="flex items-center justify-center gap-2">
                          {/* EDIT ACTUATOR */}
                          <button
                            onClick={() => navigate(`/admin/mcq/update/${mcq._id}`)}
                            className="btn btn-sm bg-blue-600 hover:bg-blue-700 border-none text-white transition hover:scale-105"
                          >
                            Edit
                          </button>

                          {/* DELETE ACTUATOR */}
                          <button
                            onClick={() => handleDelete(mcq._id)}
                            disabled={deletingId === mcq._id}
                            className="btn btn-sm btn-error text-white transition hover:scale-105"
                          >
                            {deletingId === mcq._id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

            </table>
          </div>

          {/* LOADING FEEDBACK ACCORDING TO INFINITE SCROLL STATE */}
          {loading && (
            <div className="flex justify-center py-6">
              <span className="loading loading-spinner text-purple-400"></span>
            </div>
          )}

          {/* END OF REPO SUMMARY */}
          {!hasMore && mcqs.length > 0 && (
            <div className="text-center py-6 text-gray-400 text-sm font-medium tracking-wide">
              No more problems found in database matrix index.
            </div>
          )}

        </div>
      </div>

      {/* 🔹 FOOTER */}
      <Footer />

    </div>
  );
};

export default AdminManageMCQProblem;