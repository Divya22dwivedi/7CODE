import { useEffect, useState, useRef, useCallback } from "react";
import axiosClient from "../../utils/axiosClient";
import { NavLink, useNavigate } from "react-router";

import Header from "./Header";
import Footer from "./Footer";

const AdminUpdateJobListing = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState(null);

  const observer = useRef(null);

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

      const fetchedJobs = data.jobs || [];

      setJobs(fetchedJobs);
    } catch (err) {
      console.error("Fetch admin jobs error:", err);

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

    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  // =====================================================
  // RETRY
  // =====================================================

  const handleRetry = () => {
    fetchJobs();
  };

  // =====================================================
  // STATUS
  // =====================================================

  const getStatusBadge = (isActive) => {
    return isActive
      ? "badge-success"
      : "badge-error";
  };

  const getStatusText = (isActive) => {
    return isActive ? "Active" : "Inactive";
  };

  // =====================================================
  // EMPLOYMENT TYPE
  // =====================================================

  const getEmploymentTypeBadge = (type) => {
    switch (type) {
      case "Full-Time":
        return "badge-primary";

      case "Part-Time":
        return "badge-secondary";

      case "Internship":
        return "badge-accent";

      case "Contract":
        return "badge-info";

      case "Freelance":
        return "badge-warning";

      default:
        return "badge-outline";
    }
  };

  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "-";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "-";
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

        <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex justify-center items-center">
          <div className="text-center">
            <span className="loading loading-spinner loading-lg text-white" />

            <p className="text-gray-300 mt-4">
              Loading jobs...
            </p>
          </div>
        </div>

        <Footer />
      </div>
    );
  }

  // =====================================================
  // ERROR
  // =====================================================

  if (error && jobs.length === 0) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />

        <div className="flex-1 bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex justify-center items-center">
          <div className="alert alert-error max-w-lg shadow-xl">
            <div>
              <h3 className="font-bold">
                Failed to load jobs
              </h3>

              <div className="text-sm">
                {error}
              </div>
            </div>

            <button
              onClick={handleRetry}
              className="btn btn-sm"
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
              PAGE HEADER
          ================================================= */}

          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-6">

            <div>
              <h1 className="text-3xl font-bold">
                Manage Jobs
              </h1>

              <p className="text-gray-400 mt-1">
                Update and manage existing job postings
              </p>
            </div>

            <div className="flex gap-3">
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
              TABLE
          ================================================= */}

          <div className="overflow-x-auto rounded-xl border border-white/20 bg-white/10 backdrop-blur-lg shadow-xl">

            <table className="table w-full text-white">

              <thead className="bg-white/10 text-gray-300">
                <tr>
                  <th>#</th>
                  <th>Company</th>
                  <th>Job Title</th>
                  <th>Employment</th>
                  <th>Experience</th>
                  <th>Location</th>
                  <th>Applications</th>
                  <th>Views</th>
                  <th>Status</th>
                  <th>Deadline</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {jobs.map((job, index) => (
                  <tr
                    key={job._id}
                    className="hover:bg-white/10 transition"
                  >

                    {/* =================================================
                        NUMBER
                    ================================================= */}

                    <th>
                      {index + 1}
                    </th>

                    {/* =================================================
                        COMPANY
                    ================================================= */}

                    <td>
                      <div className="flex items-center gap-3">

                        {job.companyLogo ? (
                          <img
                            src={job.companyLogo}
                            alt={
                              job.company ||
                              "Company"
                            }
                            className="w-10 h-10 rounded-lg object-cover bg-white"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center font-bold">
                            {job.company
                              ?.charAt(0)
                              ?.toUpperCase() ||
                              "?"}
                          </div>
                        )}

                        <div>
                          <div className="font-semibold">
                            {job.company || "-"}
                          </div>

                          {job.companyWebsite && (
                            <div className="text-xs text-gray-400 max-w-[180px] truncate">
                              {job.companyWebsite}
                            </div>
                          )}
                        </div>

                      </div>
                    </td>

                    {/* =================================================
                        TITLE
                    ================================================= */}

                    <td>
                      <div className="font-medium max-w-xs">
                        {job.title || "-"}
                      </div>

                      {job.featured && (
                        <span className="badge badge-warning badge-sm mt-1">
                          ⭐ Featured
                        </span>
                      )}

                      {job.verified && (
                        <span className="badge badge-success badge-sm mt-1 ml-1">
                          ✓ Verified
                        </span>
                      )}
                    </td>

                    {/* =================================================
                        EMPLOYMENT TYPE
                    ================================================= */}

                    <td>
                      <span
                        className={`badge ${getEmploymentTypeBadge(
                          job.employmentType
                        )}`}
                      >
                        {job.employmentType ||
                          "-"}
                      </span>
                    </td>

                    {/* =================================================
                        EXPERIENCE
                    ================================================= */}

                    <td>
                      <span className="text-sm">
                        {job.experienceLevel ||
                          "-"}
                      </span>
                    </td>

                    {/* =================================================
                        LOCATION
                    ================================================= */}

                    <td>
                      <div className="max-w-xs">
                        <div>
                          {job.location || "-"}
                        </div>

                        {job.workMode && (
                          <div className="text-xs text-gray-400 mt-1">
                            {job.workMode}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* =================================================
                        APPLICATIONS
                    ================================================= */}

                    <td>
                      <span className="badge badge-outline text-white border-white/30">
                        {job.totalApplications ??
                          0}
                      </span>
                    </td>

                    {/* =================================================
                        VIEWS
                    ================================================= */}

                    <td>
                      <span className="badge badge-outline text-white border-white/30">
                        {job.totalViews ?? 0}
                      </span>
                    </td>

                    {/* =================================================
                        STATUS
                    ================================================= */}

                    <td>
                      <span
                        className={`badge ${getStatusBadge(
                          job.isActive
                        )}`}
                      >
                        {getStatusText(
                          job.isActive
                        )}
                      </span>
                    </td>

                    {/* =================================================
                        DEADLINE
                    ================================================= */}

                    <td>
                      <div className="text-sm whitespace-nowrap">
                        {formatDate(
                          job.applicationDeadline
                        )}
                      </div>
                    </td>

                    {/* =================================================
                        ACTION
                    ================================================= */}

                    <td>
                      <NavLink
                        to={`/admin/update/job/${job._id}`}
                        className="btn btn-sm bg-blue-600 text-white hover:bg-blue-700 hover:scale-105 transition"
                      >
                        Update
                      </NavLink>
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>
          </div>

          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (
            <div className="flex justify-center py-5">
              <span className="loading loading-spinner loading-md" />
            </div>
          )}

          {/* =================================================
              ERROR WHILE REFRESHING
          ================================================= */}

          {error && jobs.length > 0 && (
            <div className="flex justify-center items-center gap-3 py-4">

              <span className="text-red-400 text-sm">
                {error}
              </span>

              <button
                onClick={handleRetry}
                className="btn btn-sm btn-error"
              >
                Retry
              </button>

            </div>
          )}

          {/* =================================================
              EMPTY
          ================================================= */}

          {!loading && jobs.length === 0 && (
            <div className="text-center py-16">

              <div className="text-5xl mb-4">
                💼
              </div>

              <h2 className="text-xl font-semibold">
                No jobs found
              </h2>

              <p className="text-gray-400 mt-2">
                Create a job before trying to
                update it.
              </p>

            </div>
          )}

        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AdminUpdateJobListing;