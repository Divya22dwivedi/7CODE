import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";

import {
  Briefcase,
} from "lucide-react";

import axiosClient from "../../utils/axiosClient";

import Header from "./Header";
import Footer from "./Footer";

import JobHeader from "./job/view/JobHeader";
import JobMainContent from "./job/view/JobMainContent";
import JobSidebar from "./job/view/JobSidebar";
import BottomApply from "./job/view/BottomApply";

const ViewJob = () => {
  const { jobId } = useParams();

  const navigate = useNavigate();

  const [job, setJob] = useState(null);

  const [loading, setLoading] =
    useState(true);

  const [loadingApplication, setLoadingApplication] =
    useState(true);

  const [error, setError] = useState("");

  const [isApplied, setIsApplied] =
    useState(false);

  // ============================================================
  // FETCH JOB
  // ============================================================

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await axiosClient.get(
            `/job/${jobId}`
          );

        setJob(response.data?.job);
      } catch (err) {
        console.error(
          "Fetch Job Error:",
          err
        );

        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
            "Failed to load job."
        );
      } finally {
        setLoading(false);
      }
    };

    if (jobId) {
      fetchJob();
    }
  }, [jobId]);

  // ============================================================
  // CHECK APPLICATION
  // ============================================================

  useEffect(() => {
    const checkApplication = async () => {
      try {
        setLoadingApplication(true);

        const response =
          await axiosClient.get(
            "/job/application/applied"
          );

        const applications =
          response.data?.applications ||
          response.data?.data ||
          [];

        const alreadyApplied =
          applications.some(
            (application) => {
              const applicationJob =
                application.job ||
                application.jobId;

              const applicationJobId =
                typeof applicationJob ===
                "object"
                  ? applicationJob?._id
                  : applicationJob;

              return (
                String(applicationJobId) ===
                String(jobId)
              );
            }
          );

        setIsApplied(alreadyApplied);
      } catch (err) {
        console.error(
          "Check Application Error:",
          err
        );

        /*
         * If application status cannot be
         * checked, don't block the user.
         */
        setIsApplied(false);
      } finally {
        setLoadingApplication(false);
      }
    };

    if (jobId) {
      checkApplication();
    }
  }, [jobId]);

  // ============================================================
  // FORMAT DATE
  // ============================================================

  const formatDate = (date) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "-";
    }

    return parsedDate.toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
      }
    );
  };

  // ============================================================
  // FORMAT DATE + TIME
  // ============================================================

  const formatDateTime = (date) => {
    if (!date) {
      return "-";
    }

    const parsedDate = new Date(date);

    if (
      Number.isNaN(
        parsedDate.getTime()
      )
    ) {
      return "-";
    }

    return parsedDate.toLocaleString(
      "en-IN",
      {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }
    );
  };

  // ============================================================
  // SALARY
  // ============================================================

  const getSalary = () => {
    if (!job) {
      return "Salary not disclosed";
    }

    const {
      salaryMin,
      salaryMax,
      salaryCurrency = "INR",
    } = job;

    const min =
      Number(salaryMin) || 0;

    const max =
      Number(salaryMax) || 0;

    if (!min && !max) {
      return "Salary not disclosed";
    }

    const formatter =
      new Intl.NumberFormat("en-IN");

    if (min && max) {
      return `${salaryCurrency} ${formatter.format(
        min
      )} - ${formatter.format(max)}`;
    }

    if (min) {
      return `${salaryCurrency} ${formatter.format(
        min
      )}+`;
    }

    return `${salaryCurrency} ${formatter.format(
      max
    )}`;
  };

  // ============================================================
  // APPLY
  // ============================================================

  const handleApply = () => {
    if (
      isApplied ||
      loadingApplication ||
      !job
    ) {
      return;
    }

    /*
     * External application:
     * redirect candidate to company/application URL.
     */
    if (
      job.externalApplication &&
      job.applyLink
    ) {
      window.open(
        job.applyLink,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }

    /*
     * Internal application:
     * use 7CodeArena application flow.
     */
    navigate(
      `/jobs/${job._id}/apply`
    );
  };

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
        <Header />

        <main className="flex-1 flex items-center justify-center">
          <span
            className="
              loading
              loading-spinner
              loading-lg
              text-indigo-600
            "
          />
        </main>

        <Footer />
      </div>
    );
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !job) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
        <Header />

        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <div
              className="
                w-16
                h-16
                mx-auto
                rounded-2xl
                bg-red-50
                flex
                items-center
                justify-center
                mb-5
              "
            >
              <Briefcase
                size={28}
                className="text-red-500"
              />
            </div>

            <h2 className="text-xl font-bold text-gray-800">
              Job not found
            </h2>

            <p className="text-sm text-gray-500 mt-2">
              {error ||
                "This job does not exist or is no longer available."}
            </p>

            <div className="flex justify-center gap-3 mt-6">
              <button
                onClick={() =>
                  navigate(-1)
                }
                className="
                  btn
                  bg-gray-100
                  text-gray-700
                  border-none
                "
              >
                Go Back
              </button>

              <button
                onClick={() =>
                  navigate(
                    "/accounts/login"
                  )
                }
                className="
                  btn
                  bg-indigo-600
                  hover:bg-indigo-700
                  text-white
                  border-none
                "
              >
                Log in / Sign in
              </button>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ============================================================
  // DERIVED DATA
  // ============================================================

  const responsibilities =
    Array.isArray(job.responsibilities)
      ? job.responsibilities
      : [];

  const requirements =
    Array.isArray(job.requirements)
      ? job.requirements
      : [];

  const perks =
    Array.isArray(job.perks)
      ? job.perks
      : [];

  const skills =
    Array.isArray(job.skills)
      ? job.skills
      : [];

  const tags =
    Array.isArray(job.tags)
      ? job.tags
      : [];

  const eligibleCourses =
    Array.isArray(job.eligibleCourses)
      ? job.eligibleCourses
      : [];

  const eligibleBranches =
    Array.isArray(job.eligibleBranches)
      ? job.eligibleBranches
      : [];

  const eligibleBatches =
    Array.isArray(job.eligibleBatches)
      ? job.eligibleBatches
      : [];

  // ============================================================
  // MAIN UI
  // ============================================================

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB]">
      <Header />

      <main className="flex-1">
        <div
          className="
            max-w-7xl
            mx-auto
            px-4
            md:px-8
            py-8
          "
        >
          {/* ==================================================
              JOB HEADER
          ================================================== */}

          <JobHeader
            job={job}
            tags={tags}
            isApplied={isApplied}
            loadingApplication={
              loadingApplication
            }
            formatDate={formatDate}
            getSalary={getSalary}
            handleApply={handleApply}
            navigate={navigate}
          />

          {/* ==================================================
              MAIN CONTENT
          ================================================== */}

          <div
            className="
              grid
              lg:grid-cols-[minmax(0,1fr)_340px]
              gap-6
              mt-6
            "
          >
            {/* LEFT */}
            <JobMainContent
              job={job}
              responsibilities={
                responsibilities
              }
              requirements={requirements}
              skills={skills}
              perks={perks}
            />

            {/* RIGHT SIDEBAR */}
            <JobSidebar
              job={job}
              eligibleCourses={
                eligibleCourses
              }
              eligibleBranches={
                eligibleBranches
              }
              eligibleBatches={
                eligibleBatches
              }
              formatDate={formatDate}
              formatDateTime={
                formatDateTime
              }
              getSalary={getSalary}
            />
          </div>

          {/* ==================================================
              BOTTOM APPLY
          ================================================== */}

          <BottomApply
            job={job}
            isApplied={isApplied}
            loadingApplication={
              loadingApplication
            }
            formatDate={formatDate}
            handleApply={handleApply}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ViewJob;