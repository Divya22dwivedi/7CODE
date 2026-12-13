import { useEffect, useState, useCallback } from "react";
import {
  Home,
  ShieldCheck,
  Globe,
  Tag,
  Wallet,
  Clock3,
  Briefcase,
  User,
  Calendar,
  FileText,
  Rocket,
  Edit2,
  Plus,
  MapPin,
  Clock,
  Building2,
  ChevronRight,
  Search,
  RefreshCw,
  IndianRupee,
  GraduationCap,
  Award,
  Users,
  ExternalLink
} from "lucide-react";
import { useNavigate } from "react-router";
import axiosClient from "../../utils/axiosClient";
import Header2 from "./Header";
import Footer2 from "./Footer";

// ============================================================
// THEME HOOK
// ============================================================
const useTheme = () => {
  const checkTheme = () => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("login-theme") === "dark" ||
        document.documentElement.dataset.theme === "dark" ||
        document.documentElement.classList.contains("dark")
      );
    }
    return false;
  };

  const [isDark, setIsDark] = useState(checkTheme);

  useEffect(() => {
    setIsDark(checkTheme());

    const observer = new MutationObserver(() => {
      setIsDark(checkTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const handleStorage = () => setIsDark(checkTheme());
    window.addEventListener("storage", handleStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return isDark;
};

// ============================================================
// SIDEBAR ITEM
// ============================================================

const SidebarItem = ({ icon: Icon, label, active, onClick, isDark }) => (
  <button
    onClick={onClick}
    title={label}
    className={`
      w-14 h-14 mb-3 rounded-xl cursor-pointer flex flex-col items-center justify-center transition-all duration-200
      ${active 
        ? "bg-indigo-600 text-white shadow-lg" 
        : isDark 
          ? "text-slate-400 hover:bg-slate-800 hover:text-indigo-400" 
          : "text-gray-500 hover:bg-indigo-50 hover:text-indigo-600"}
    `}
  >
    <Icon size={21} />
    <span className="text-[9px] mt-1 font-medium">{label}</span>
  </button>
);

// ============================================================
// EMPTY STATE
// ============================================================

const EmptyState = ({ title, message, isDark }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors ${isDark ? "bg-indigo-900/30" : "bg-indigo-50"}`}>
      <FileText size={28} className="text-indigo-500" />
    </div>
    <h3 className={`text-lg font-bold transition-colors ${isDark ? "text-slate-200" : "text-gray-700"}`}>
      {title}
    </h3>
    <p className={`text-sm mt-2 transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>
      {message || `No ${title.toLowerCase()} found.`}
    </p>
  </div>
);

const TagPill = ({ children, variant = "indigo", isDark }) => {
  const variants = {
    indigo: isDark ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100",
    purple: isDark ? "bg-purple-500/10 text-purple-400 border-purple-500/20" : "bg-purple-50 text-purple-600 border-purple-100",
    green: isDark ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100",
    yellow: isDark ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" : "bg-yellow-50 text-yellow-700 border-yellow-100",
    orange: isDark ? "bg-orange-500/10 text-orange-400 border-orange-500/20" : "bg-orange-50 text-orange-600 border-orange-100",
    blue: isDark ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-blue-50 text-blue-600 border-blue-100",
  };

  return (
    <span className={`inline-flex items-center text-xs font-medium px-3 py-1.5 rounded-full border transition-colors ${variants[variant] || variants.indigo}`}>
      {children}
    </span>
  );
};

// ============================================================
// DATE FORMATTER
// ============================================================

const formatDate = (date) => {
  if (!date) return "-";
  try {
    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return "-";
  }
};

// ============================================================
// SALARY FORMATTER
// ============================================================

const getSalaryText = (job) => {
  const min = Number(job?.salaryMin || 0);
  const max = Number(job?.salaryMax || 0);
  const currency = job?.salaryCurrency || "INR";

  if (!min && !max) return "Salary not disclosed";

  const formatter = new Intl.NumberFormat("en-IN");

  if (min && max) return `${currency} ${formatter.format(min)} - ${formatter.format(max)}`;
  if (min) return `${currency} ${formatter.format(min)}+`;
  return `${currency} ${formatter.format(max)}`;
};

// ============================================================
// JOB CARD
// ============================================================

const JobCard = ({
  job,
  isApplied = false,
  applicationStatus = null,
  appliedAt = null,
  onClick,
  isDark
}) => {
  const status = applicationStatus?.toLowerCase();

  return (
    <article
      onClick={onClick}
      className={`p-6 md:p-7 cursor-pointer transition-colors duration-200 border-b last:border-b-0
        ${isDark ? "bg-slate-900 border-slate-800 hover:bg-slate-800/80" : "bg-white border-gray-100 hover:bg-gray-50"}
      `}
    >
      <div className="flex flex-col md:flex-row gap-5">
        {/* LOGO */}
        <div className={`w-16 h-16 rounded-xl border flex items-center justify-center overflow-hidden shrink-0 transition-colors
          ${isDark ? "bg-slate-800 border-slate-700" : "bg-gray-50 border-gray-200"}
        `}>
          {job.companyLogo ? (
            <img src={job.companyLogo} alt={job.company || "Company"} className="w-full h-full object-contain p-2" />
          ) : (
            <Building2 size={28} className={isDark ? "text-slate-500" : "text-gray-400"} />
          )}
        </div>

        {/* MAIN INFO */}
        <div className="flex-1 min-w-0">
          {/* BADGES */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {job.verified && (
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors
                ${isDark ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100"}
              `}>
                <ShieldCheck size={12} /> Verified
              </span>
            )}

            {job.featured && (
              <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors
                ${isDark ? "bg-yellow-500/10 text-yellow-400 border-yellow-500/20" : "bg-yellow-50 text-yellow-600 border-yellow-100"}
              `}>
                ⭐ Featured
              </span>
            )}

            {job.category && (
              <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors
                ${isDark ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100"}
              `}>
                {job.category}
              </span>
            )}

            {isApplied && (
              <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors
                ${status === "rejected"
                  ? (isDark ? "bg-red-500/10 text-red-400 border-red-500/20" : "bg-red-50 text-red-600 border-red-100")
                  : status === "accepted"
                    ? (isDark ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-emerald-50 text-emerald-600 border-emerald-100")
                    : (isDark ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-blue-50 text-blue-600 border-blue-100")
                }
              `}>
                {applicationStatus || "Applied"}
              </span>
            )}
          </div>

          <h3 className={`text-xl md:text-2xl font-bold line-clamp-2 transition-colors ${isDark ? "text-slate-100" : "text-gray-800"}`}>
            {job.title}
          </h3>
          <p className={`font-semibold mt-1 transition-colors ${isDark ? "text-indigo-400" : "text-indigo-600"}`}>
            {job.company}
          </p>

          {/* BASIC INFO */}
          <div className={`flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm transition-colors ${isDark ? "text-slate-400" : "text-gray-500"}`}>
            {job.location && (
              <span className="flex items-center gap-1.5"><MapPin size={14} />{job.location}</span>
            )}
            {job.employmentType && (
              <span className="flex items-center gap-1.5"><Briefcase size={14} />{job.employmentType}</span>
            )}
            {job.workMode && (
              <span className="flex items-center gap-1.5"><Globe size={14} />{job.workMode}</span>
            )}
            {job.experienceLevel && (
              <span className="flex items-center gap-1.5"><Award size={14} />{job.experienceLevel}</span>
            )}
            {job.openings && (
              <span className="flex items-center gap-1.5"><Users size={14} />{job.openings} Openings</span>
            )}
          </div>

          {/* INTERNSHIP / WORK DETAILS */}
          <div className="flex flex-wrap gap-2 mt-4">
            {Number(job.internshipDuration) > 0 && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors
                ${isDark ? "bg-indigo-500/10 text-indigo-400 border-indigo-500/20" : "bg-indigo-50 text-indigo-600 border-indigo-100"}
              `}>
                <Clock size={14} />
                <span className={isDark ? "text-slate-400" : "text-gray-500"}>Duration:</span>
                <span className="font-semibold">{job.internshipDuration} {job.internshipDurationUnit || "Months"}</span>
              </span>
            )}

            {Number(job.workingHoursPerDay) > 0 && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors
                ${isDark ? "bg-blue-500/10 text-blue-400 border-blue-500/20" : "bg-blue-50 text-blue-600 border-blue-100"}
              `}>
                <Clock size={14} />
                <span className={isDark ? "text-slate-400" : "text-gray-500"}>Hours:</span>
                <span className="font-semibold">{job.workingHoursPerDay} hrs/day</span>
              </span>
            )}

            {Number(job.workingDaysPerWeek) > 0 && (
              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors
                ${isDark ? "bg-purple-500/10 text-purple-400 border-purple-500/20" : "bg-purple-50 text-purple-600 border-purple-100"}
              `}>
                <Calendar size={14} />
                <span className={isDark ? "text-slate-400" : "text-gray-500"}>Days:</span>
                <span className="font-semibold">{job.workingDaysPerWeek} days/week</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* TAGS / SKILLS */}
      {((job.skills?.length > 0) || (job.tags?.length > 0)) && (
        <div className="mt-5 flex flex-wrap gap-2">
          {job.skills?.slice(0, 6).map((skill, index) => (
            <TagPill key={`skill-${index}`} variant="blue" isDark={isDark}>{skill}</TagPill>
          ))}
          {job.tags?.slice(0, 4).map((tag, index) => (
            <TagPill key={`tag-${index}`} variant="purple" isDark={isDark}>
              <Tag size={11} className="mr-1" />{tag}
            </TagPill>
          ))}
        </div>
      )}

      {/* BOTTOM */}
      <div className={`mt-6 pt-5 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${isDark ? "border-slate-800" : "border-gray-100"}`}>
        <div>
          <div className={`flex items-center gap-2 font-bold transition-colors ${isDark ? "text-slate-200" : "text-gray-800"}`}>
            <Wallet size={18} className={isDark ? "text-indigo-400" : "text-indigo-600"} />
            {getSalaryText(job)}
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-1 mt-1">
            <p className={`text-xs transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>
              Deadline: <span className={isDark ? "text-slate-300" : "text-gray-600"}>{formatDate(job.applicationDeadline)}</span>
            </p>
            {appliedAt && (
              <p className={`text-xs transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>
                Applied: <span className={isDark ? "text-slate-300" : "text-gray-600"}>{formatDate(appliedAt)}</span>
              </p>
            )}
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onClick();
          }}
          className="btn btn-sm bg-indigo-600 hover:bg-indigo-700 text-white border-none px-6"
        >
          View Job <ExternalLink size={15} />
        </button>
      </div>
    </article>
  );
};

// ============================================================
// ALL JOBS VIEW
// ============================================================

const AllJobsView = ({ isDark }) => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [appliedJobIds, setAppliedJobIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [loadingApplications, setLoadingApplications] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchJobs = useCallback(async (currentPage = 1) => {
    try {
      setLoading(true);
      setError("");
      const response = await axiosClient.get(`/job/getalljobs?page=${currentPage}&limit=10`);
      setJobs(response.data.jobs || []);
      setTotalPages(response.data.totalPages || 1);
    } catch (error) {
      setError(error.response?.data?.error || error.response?.data?.message || "Failed to load jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAppliedJobs = useCallback(async () => {
    try {
      setLoadingApplications(true);
      const response = await axiosClient.get("/job/application/applied");
      const applications = response.data?.applications || response.data?.data || [];
      const ids = new Set();
      applications.forEach((app) => {
        const job = app.job || app.jobId;
        const jobId = typeof job === "object" ? job?._id : job;
        if (jobId) ids.add(jobId);
      });
      setAppliedJobIds(ids);
    } finally {
      setLoadingApplications(false);
    }
  }, []);

  useEffect(() => { fetchJobs(page); }, [page, fetchJobs]);
  useEffect(() => { fetchAppliedJobs(); }, [fetchAppliedJobs]);

  const filteredJobs = jobs.filter((job) => {
    if (!search.trim()) return true;
    const value = search.toLowerCase().trim();
    return (
      job.title?.toLowerCase().includes(value) ||
      job.company?.toLowerCase().includes(value) ||
      job.location?.toLowerCase().includes(value) ||
      job.category?.toLowerCase().includes(value) ||
      job.employmentType?.toLowerCase().includes(value) ||
      job.workMode?.toLowerCase().includes(value) ||
      job.experienceLevel?.toLowerCase().includes(value) ||
      job.skills?.some((s) => s?.toLowerCase().includes(value)) ||
      job.tags?.some((t) => t?.toLowerCase().includes(value))
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <span className="loading loading-spinner loading-lg text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-500 text-sm mb-4">{error}</p>
        <button onClick={() => fetchJobs(page)} className="btn btn-sm bg-indigo-600 text-white border-none hover:bg-indigo-700">
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-2xl font-bold transition-colors ${isDark ? "text-slate-100" : "text-gray-800"}`}>All Jobs</h2>
          <p className={`text-sm mt-1 transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>Find your next opportunity</p>
        </div>
        {/* SEARCH */}
        <div className="relative w-full md:w-80">
          <Search size={17} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isDark ? "text-slate-500" : "text-gray-400"}`} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs, companies, skills..."
            className={`input w-full pl-10 border transition-colors focus:outline-none focus:border-indigo-500
              ${isDark ? "bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500" : "bg-white border-gray-200 text-gray-700"}
            `}
          />
        </div>
      </div>

      {/* JOB LIST */}
      <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
        {filteredJobs.length === 0 ? (
          <EmptyState title="No Jobs" message={search ? "No jobs match your search." : "There are no jobs available right now."} isDark={isDark} />
        ) : (
          <div className="flex flex-col">
            {filteredJobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                isApplied={appliedJobIds.has(job._id)}
                onClick={() => navigate(`/jobs/${job._id}`)}
                isDark={isDark}
              />
            ))}
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className={`btn btn-sm ${isDark ? "btn-outline border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white" : ""}`}>
            Previous
          </button>
          <span className={`text-sm transition-colors ${isDark ? "text-slate-400" : "text-gray-500"}`}>
            Page {page} of {totalPages}
          </span>
          <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className={`btn btn-sm ${isDark ? "btn-outline border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white" : ""}`}>
            Next
          </button>
        </div>
      )}
    </div>
  );
};

// ============================================================
// APPLIED JOBS VIEW
// ============================================================

const AppliedJobsView = ({ isDark }) => {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const appRes = await axiosClient.get("/job/application/applied");
      const apps = appRes.data?.applications || appRes.data?.data || [];
      const jobRes = await axiosClient.get("/job/getalljobs?page=1&limit=1000");
      const allJobs = jobRes.data?.jobs || [];
      const jobsMap = new Map();
      allJobs.forEach((job) => {
        if (job?._id) jobsMap.set(String(job._id), job);
      });

      const merged = apps.map((app) => {
        const appJob = app.job || app.jobId;
        const jobId = typeof appJob === "object" ? appJob?._id : appJob;
        if (!jobId) return null;
        const completeJob = jobsMap.get(String(jobId));
        const job = completeJob || (typeof appJob === "object" ? appJob : null);
        if (!job?._id) return null;
        return { ...app, job };
      }).filter(Boolean);

      setApplications(merged);
    } catch (err) {
      setError(err.response?.data?.error || err.response?.data?.message || "Failed to load applied jobs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchApplications(); }, [fetchApplications]);

  const filteredApplications = applications.filter((app) => {
    const job = app.job || app.jobId || {};
    if (!job || typeof job !== "object") return false;
    if (!search.trim()) return true;
    const value = search.toLowerCase().trim();
    return (
      job.title?.toLowerCase().includes(value) ||
      job.company?.toLowerCase().includes(value) ||
      job.location?.toLowerCase().includes(value) ||
      job.category?.toLowerCase().includes(value) ||
      job.employmentType?.toLowerCase().includes(value) ||
      job.workMode?.toLowerCase().includes(value) ||
      job.experienceLevel?.toLowerCase().includes(value) ||
      job.skills?.some((s) => s?.toLowerCase().includes(value)) ||
      job.tags?.some((t) => t?.toLowerCase().includes(value)) ||
      app.status?.toLowerCase().includes(value)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <span className="loading loading-spinner loading-lg text-indigo-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center">
        <p className="text-red-500 text-sm mb-4">{error}</p>
        <button onClick={fetchApplications} className="btn btn-sm bg-indigo-600 hover:bg-indigo-700 text-white border-none">
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className={`text-2xl font-bold transition-colors ${isDark ? "text-slate-100" : "text-gray-800"}`}>Applied Jobs</h2>
          <p className={`text-sm mt-1 transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>Track the jobs you've applied for</p>
        </div>
        {/* SEARCH */}
        <div className="relative w-full md:w-80">
          <Search size={17} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isDark ? "text-slate-500" : "text-gray-400"}`} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applied jobs..."
            className={`input w-full pl-10 border transition-colors focus:outline-none focus:border-indigo-500
              ${isDark ? "bg-slate-900 border-slate-700 text-slate-200 placeholder-slate-500" : "bg-white border-gray-200 text-gray-700"}
            `}
          />
        </div>
      </div>

      {/* JOB LIST */}
      <div className={`border rounded-2xl overflow-hidden shadow-sm transition-colors ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}>
        {filteredApplications.length === 0 ? (
          <EmptyState title="No Applied Jobs" message={search ? "No applied jobs match your search." : "You haven't applied to any jobs yet."} isDark={isDark} />
        ) : (
          <div className="flex flex-col">
            {filteredApplications.map((app, index) => {
              const job = app.job || app.jobId || {};
              if (!job || typeof job !== "object" || !job._id) return null;
              return (
                <JobCard
                  key={app._id || `${job._id}-${index}`}
                  job={job}
                  isApplied={true}
                  applicationStatus={app.status || "Applied"}
                  appliedAt={app.createdAt || app.appliedAt}
                  onClick={() => navigate(`/jobs/${job._id}`)}
                  isDark={isDark}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// PROFILE VIEW
// ============================================================

const ProfileView = ({ isDark }) => (
  <div className="relative max-w-5xl mx-auto">
    {/* ================= BLURRED JOB PROFILE ================= */}
    <div className={`border rounded-xl p-10 shadow-sm blur-[5px] select-none pointer-events-none transition-colors duration-500
      ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-gray-200"}
    `}>
      <h3 className={`text-2xl font-bold mb-8 border-b pb-4 transition-colors ${isDark ? "text-slate-100 border-slate-700" : "text-gray-800 border-gray-200"}`}>
        Job Profile
      </h3>

      <div className="space-y-6">
        <div className="grid grid-cols-3 py-2">
          <span className={`text-sm transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>Full Name:</span>
          <span className={`col-span-2 text-sm font-semibold transition-colors ${isDark ? "text-slate-200" : "text-gray-700"}`}>Saket Kumar</span>
        </div>
        <div className="grid grid-cols-3 py-2">
          <span className={`text-sm transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>Date of Birth:</span>
          <span className={`col-span-2 text-sm font-semibold transition-colors ${isDark ? "text-slate-200" : "text-gray-700"}`}>20 September, 2003</span>
        </div>
        <div className={`grid grid-cols-3 py-2 border-b pb-6 transition-colors ${isDark ? "border-slate-800" : "border-gray-100"}`}>
          <span className={`text-sm transition-colors ${isDark ? "text-slate-400" : "text-gray-400"}`}>Current College:</span>
          <span className={`col-span-2 text-sm font-semibold flex items-center gap-2 transition-colors ${isDark ? "text-indigo-400" : "text-indigo-600"}`}>
            Lalit Narayan Mishra Institute, Patna
            <Edit2 size={12} className="cursor-pointer" />
          </span>
        </div>
        <div className="pt-6">
          <div className="flex justify-between items-center mb-4">
            <h4 className={`font-bold transition-colors ${isDark ? "text-slate-200" : "text-gray-800"}`}>Summary</h4>
            <button className="bg-indigo-700 text-white px-5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1">
              <Plus size={14} /> Add new
            </button>
          </div>
          <p className={`text-sm italic transition-colors ${isDark ? "text-slate-500" : "text-gray-400"}`}>
            You have not added a profile summary yet.
          </p>
        </div>
      </div>
    </div>

    {/* ================= COMING SOON OVERLAY ================= */}
    <div className="absolute inset-0 z-20 flex items-center justify-center rounded-xl bg-black/50 backdrop-blur-[4px]">
      <div className="text-center px-6">
        <div className="inline-flex items-center px-4 py-2 mb-4 rounded-full bg-black/60 border border-white/20 text-white text-[11px] font-bold tracking-[3px]">
          JOB PROFILE
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.7)]">
          Coming Soon
        </h2>
        <p className="mt-3 text-sm md:text-base text-white/75 max-w-md mx-auto leading-relaxed">
          Job profile management is currently under development. You will soon be able to manage your professional information here.
        </p>
      </div>
    </div>
  </div>
);

// ============================================================
// MAIN JOBS COMPONENT
// ============================================================

function Jobs() {
  const [activeTab, setActiveTab] = useState("allJobs");
  const isDark = useTheme();

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${isDark ? "bg-[#0B1120]" : "bg-[#F9FAFB]"}`}>
      <Header2 />

      <div className="flex flex-1 min-h-0">
        {/* SIDEBAR */}
        <aside className={`w-20 border-r flex flex-col items-center py-6 shadow-sm z-20 shrink-0 transition-colors duration-500
          ${isDark ? "bg-slate-900 border-slate-800" : "bg-white border-gray-200"}
        `}>
          <SidebarItem icon={Home} label="All Jobs" active={activeTab === "allJobs"} onClick={() => setActiveTab("allJobs")} isDark={isDark} />
          <SidebarItem icon={Briefcase} label="Applied Jobs" active={activeTab === "appliedJobs"} onClick={() => setActiveTab("appliedJobs")} isDark={isDark} />
          <SidebarItem icon={User} label="Job Profile" active={activeTab === "profile"} onClick={() => setActiveTab("profile")} isDark={isDark} />
          <SidebarItem icon={Calendar} label="Interviews" active={activeTab === "interviews"} onClick={() => setActiveTab("interviews")} isDark={isDark} />
          <SidebarItem icon={FileText} label="Assessments" active={activeTab === "assessments"} onClick={() => setActiveTab("assessments")} isDark={isDark} />
          <SidebarItem icon={Rocket} label="Referrals" active={activeTab === "referrals"} onClick={() => setActiveTab("referrals")} isDark={isDark} />
        </aside>

        {/* CONTENT */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className={`flex-1 overflow-y-auto p-6 md:p-10 transition-colors duration-500 ${isDark ? "bg-[#0B1120]" : "bg-[#F9FAFB]"}`}>
            {activeTab === "allJobs" && <AllJobsView isDark={isDark} />}
            {activeTab === "appliedJobs" && <AppliedJobsView isDark={isDark} />}
            {activeTab === "profile" && <ProfileView isDark={isDark} />}
            {activeTab === "interviews" && (
              <EmptyState title="Interviews" message="Your upcoming interviews will appear here." isDark={isDark} />
            )}
            {activeTab === "assessments" && (
              <EmptyState title="Assessments" message="Your job assessments will appear here." isDark={isDark} />
            )}
            {activeTab === "referrals" && (
              <EmptyState title="Referrals" message="Your referrals will appear here." isDark={isDark} />
            )}
          </main>
        </div>
      </div>

      <Footer2 />
    </div>
  );
}

export default Jobs;