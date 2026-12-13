import { useEffect, useState, useRef, useCallback } from 'react';
import axiosClient from '../../utils/axiosClient';
import { NavLink, useNavigate } from 'react-router';

import Header from './Header';
import Footer from './Footer';

const AdminUpdateMCQ = () => {
  const navigate = useNavigate();

  const [mcqs, setMcqs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ FIXED: Wrapped in useCallback to prevent reference-recreation loop bugs
  const fetchMCQs = useCallback(async () => {
    if (loading || !hasMore) return;

    setLoading(true);
    try {
      const { data } = await axiosClient.get(
        `/mcq/getAllMCQProblem?page=${page}&limit=20`
      );

      const newMCQs = data.mcqs || [];

      // 🔥 PREVENT DUPLICATES
      setMcqs(prev => {
        const ids = new Set(prev.map(m => m._id));
        const filtered = newMCQs.filter(m => !ids.has(m._id));
        return [...prev, ...filtered];
      });

      setHasMore(page < (data.totalPages || 1));
      setError(null);

    } catch (err) {
      console.error(err);
      setError('Failed to fetch MCQs');
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, hasMore]); 

  // ✅ LOAD ON PAGE CHANGE
  useEffect(() => {
    fetchMCQs();
  }, [page]);

  // ✅ INTERSECTION OBSERVER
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

  // ✅ RETRY
  const handleRetry = () => {
    setError(null);
    fetchMCQs();
  };

  // ✅ DIFFICULTY COLOR
  const getDifficultyBadge = (difficulty) => {
    switch (difficulty) {
      case 'Basic': return 'badge-neutral';
      case 'Easy': return 'badge-success';
      case 'Medium': return 'badge-warning';
      case 'Hard': return 'badge-error';
      default: return 'badge-neutral';
    }
  };

  // ✅ INITIAL LOADER
  if (initialLoading) {
    return (
      <div className="flex flex-col min-h-screen justify-between bg-slate-900">
        <Header />
        <div className="flex justify-center items-center flex-1">
          <span className="loading loading-spinner loading-lg text-purple-400"></span>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">

      <Header />

      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto p-6">

          {/* HEADER */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Manage MCQs</h1>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-sm bg-white/10 border border-white/20 text-white hover:bg-white/20"
            >
              Back
            </button>
          </div>

          {/* ERROR UI CONTEXT BUFFER */}
          {error && mcqs.length === 0 ? (
            <div className="alert alert-error shadow-lg my-4 max-w-md mx-auto">
              <span>{error}</span>
              <button onClick={handleRetry} className="btn btn-sm ml-4">
                Retry
              </button>
            </div>
          ) : (
            /* TABLE */
            <div className="overflow-x-auto rounded-xl border border-white/20 bg-white/10 backdrop-blur-lg shadow-xl">
              <table className="table w-full text-white">

                <thead className="bg-white/10 text-gray-300">
                  <tr>
                    <th>#</th>
                    <th>Question</th>
                    <th>Category</th>
                    <th>Stage</th>
                    <th>Difficulty</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {mcqs.map((mcq, index) => {
                    const isLast = index === mcqs.length - 1;

                    return (
                      <tr
                        key={mcq._id}
                        ref={isLast ? lastRowRef : null}
                        className="hover:bg-white/10 transition border-b border-white/10"
                      >
                        <th>{index + 1}</th>

                        {/* QUESTION */}
                        <td className="max-w-xs truncate">
                          {mcq.question}
                        </td>

                        {/* CATEGORY */}
                        <td>
                          <span className="badge badge-outline text-white border-white/30">
                            {mcq.category}
                          </span>
                        </td>

                        {/* STAGE */}
                        <td>
                          <span className="badge badge-outline text-white border-white/30">
                            {mcq.stage}
                          </span>
                        </td>

                        {/* DIFFICULTY */}
                        <td>
                          <span className={`badge ${getDifficultyBadge(mcq.difficulty)}`}>
                            {mcq.difficulty}
                          </span>
                        </td>

                        {/* ACTION */}
                        <td>
                          <NavLink
                            to={`/admin/update/mcqProblem/${mcq._id}`}
                            className="btn btn-sm bg-blue-600 text-white border-none hover:bg-blue-500 hover:scale-105 transition-all"
                          >
                            Update
                          </NavLink>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>

              </table>
            </div>
          )}

          {/* LOADING NEXT PAGES INDICATOR */}
          {loading && !initialLoading && (
            <div className="flex justify-center py-6">
              <span className="loading loading-spinner loading-md text-purple-400"></span>
            </div>
          )}

          {/* END OF SCOPE NOTIFICATION */}
          {!hasMore && mcqs.length > 0 && (
            <div className="text-center py-6 text-gray-400 text-sm font-medium tracking-wide">
              All matching data indices loaded ✓
            </div>
          )}

        </div>
      </div>

      <Footer />

    </div>
  );
};

export default AdminUpdateMCQ;