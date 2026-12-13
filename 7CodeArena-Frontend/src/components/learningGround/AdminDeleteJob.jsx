import { useEffect, useState } from "react";
import axiosClient from "../../utils/axiosClient";
import { useNavigate } from "react-router";

import Header from "./Header";
import Footer from "./Footer";

const AdminDeleteJob = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // =====================================================
  // FETCH ALL ADMIN JOBS
  // =====================================================

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axiosClient.get(
        "/job/admin/getalljobs"
      );

      setJobs(data.jobs || []);
    } catch (err) {
      console.error("Fetch Admin Jobs Error:", err);

      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to fetch jobs"
      );
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {
    fetchJobs();
  }, []);

  // =====================================================
  // DELETE JOB
  // =====================================================

  const handleDelete = async (jobId) => {
    const job = jobs.find(
      (item) => item._id === jobId
    );

    const confirmed = window.confirm(
      `Are you sure you want to delete "${job?.title || "this job"}"?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(jobId);
      setError(null);

      await axiosClient.delete(
        `/job/delete/${jobId}`
      );

      // Remove deleted job immediately
      setJobs((prev) =>
        prev.filter((item) => item._id !== jobId)
      );
    } catch (err) {
      console.error("Delete Job Error:", err);

      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          "Failed to delete job"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // RETRY
  // =====================================================

  const handleRetry = () => {
    fetchJobs();
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) {
      return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // =====================================================
  // INITIAL LOADING
  // =====================================================

  if (initialLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
          <div className="text-center text-white">
            <span className="loading loading-spinner loading-lg" />

            <p className="mt-4 text-gray-300">
              Loading jobs...
            </p>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // =====================================================
  // ERROR WITH NO JOBS
  // =====================================================

  if (error && jobs.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-400 text-lg mb-4">
              {error}
            </p>

            <button
              onClick={handleRetry}
              className="btn btn-primary"
            >
              Retry
            </button>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white">
        <div className="container mx-auto p-6">

          {/* =================================================
              HEADER
          ================================================= */}

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">

            <div>
              <h1 className="text-3xl font-bold">
                Delete Jobs
              </h1>

              <p className="text-gray-400 mt-1">
                Manage and remove job postings
              </p>
            </div>

            <div className="flex items-center gap-3">

              <span className="badge badge-lg badge-outline text-white border-white/30">
                {jobs.length}{" "}
                {jobs.length === 1
                  ? "Job"
                  : "Jobs"}
              </span>

              <button
                onClick={() => navigate(-1)}
                className="btn btn-sm bg-white/10 text-white border border-white/20 hover:bg-white/20"
              >
                Back
              </button>

            </div>
          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="mb-4 p-4 rounded-lg border border-red-500/30 bg-red-500/10 flex justify-between items-center gap-4">

              <p className="text-red-400">
                {error}
              </p>

              <button
                onClick={handleRetry}
                className="btn btn-sm btn-error"
              >
                Retry
              </button>

            </div>
          )}

          {/* =================================================
              TABLE
          ================================================= */}

          <div className="overflow-x-auto rounded-xl border border-white/20 bg-white/10 backdrop-blur-lg shadow-xl">

            <table className="table w-full text-white">

              <thead className="bg-white/10 text-gray-300">

                <tr>
                  <th>#</th>
                  <th>Job Title</th>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Employment</th>
                  <th>Experience</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th>Applications</th>
                  <th>Deadline</th>
                  <th>Action</th>
                </tr>

              </thead>

              <tbody>

                {jobs.map((job, index) => (
                  <tr
                    key={job._id}
                    className="hover:bg-white/10 transition"
                  >

                    {/* NUMBER */}

                    <th>
                      {index + 1}
                    </th>

                    {/* TITLE */}

                    <td>
                      <div className="font-semibold max-w-xs">
                        {job.title || "—"}
                      </div>

                      {job.category && (
                        <div className="text-xs text-gray-400 mt-1">
                          {job.category}
                        </div>
                      )}
                    </td>

                    {/* COMPANY */}

                    <td>
                      <div className="flex items-center gap-3">

                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={job.company}
                            className="w-9 h-9 rounded-lg object-cover bg-white"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center font-bold">
                            {job.company
                              ?.charAt(0)
                              ?.toUpperCase() || "?"}
                          </div>
                        )}

                        <span>
                          {job.company || "—"}
                        </span>

                      </div>
                    </td>

                    {/* LOCATION */}

                    <td>
                      <div>
                        {job.location || "Remote"}
                      </div>

                      {job.workMode && (
                        <div className="text-xs text-gray-400 mt-1">
                          {job.workMode}
                        </div>
                      )}
                    </td>

                    {/* EMPLOYMENT TYPE */}

                    <td>
                      <span className="badge badge-outline text-white border-white/30 whitespace-nowrap">
                        {job.employmentType || "—"}
                      </span>
                    </td>

                    {/* EXPERIENCE */}

                    <td>
                      {job.experienceLevel || "—"}
                    </td>

                    {/* STATUS */}

                    <td>
                      <span
                        className={`badge ${
                          job.isActive
                            ? "badge-success"
                            : "badge-error"
                        }`}
                      >
                        {job.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>

                    {/* FEATURED */}

                    <td>
                      {job.featured ? (
                        <span className="badge badge-warning">
                          ⭐ Featured
                        </span>
                      ) : (
                        <span className="text-gray-500">
                          —
                        </span>
                      )}
                    </td>

                    {/* APPLICATIONS */}

                    <td>
                      <span className="badge badge-outline text-white border-white/30">
                        {job.totalApplications ?? 0}
                      </span>
                    </td>

                    {/* DEADLINE */}

                    <td>
                      <span className="text-sm whitespace-nowrap">
                        {formatDate(
                          job.applicationDeadline
                        )}
                      </span>
                    </td>

                    {/* DELETE */}

                    <td>
                      <button
                        onClick={() =>
                          handleDelete(job._id)
                        }
                        disabled={
                          deletingId === job._id
                        }
                        className="btn btn-sm btn-error hover:scale-105 transition"
                      >
                        {deletingId === job._id
                          ? (
                            <>
                              <span className="loading loading-spinner loading-xs" />
                              Deleting...
                            </>
                          )
                          : "Delete"}
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {/* =================================================
                EMPTY
            ================================================= */}

            {jobs.length === 0 && !loading && (
              <div className="text-center py-16">

                <div className="text-5xl mb-4">
                  💼
                </div>

                <p className="text-gray-400 text-lg">
                  No jobs found
                </p>

                <p className="text-gray-500 text-sm mt-2">
                  There are currently no job postings.
                </p>

              </div>
            )}

          </div>

          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (
            <div className="flex justify-center py-6">
              <span className="loading loading-spinner loading-md" />
            </div>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminDeleteJob;