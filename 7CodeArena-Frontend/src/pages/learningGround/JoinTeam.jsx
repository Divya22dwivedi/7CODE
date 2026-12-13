import { useEffect, useState } from "react";
import { Briefcase, Search, MapPin, Clock, ArrowRight } from "lucide-react";
import { NavLink, useNavigate } from "react-router";

import Header from "../../components/learningGround/Header";
import Footer2 from "../../components/learningGround/Footer";
import axiosClient from "../../utils/axiosClient";

const JoinTeam = () => {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const navText =
    "inline-block transform transition-transform duration-300 ease-out " +
    "group-hover:scale-110 group-active:scale-95";

  const fetchJobs = async () => {
    try {
      setLoading(true);

      const res = await axiosClient.get("/job/getalljobs");

      /*
        Adjust this depending on your backend response.

        Supported examples:
        {
          jobs: [...]
        }

        OR
        [...]
      */
      const fetchedJobs = res.data?.jobs || res.data || [];

      setJobs(
        Array.isArray(fetchedJobs)
          ? fetchedJobs.filter(
              (job) =>
                job.isActive !== false &&
                job.status !== "CLOSED"
            )
          : []
      );
    } catch (error) {
      console.error("Fetch careers jobs error:", error);
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleApply = (job) => {
    /*
      Redirect to your job portal.

      If your job portal route is different,
      change "/jobs" below.
    */
    navigate(`/jobs/${job._id}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">

      {/* Header */}
      <Header />

      {/* =====================================================
    CAREER NOTICE MARQUEE
===================================================== */}

<div className="mt-2 bg-[#e8f1ff] border-b border-[#c9dcff] text-gray-800 py-2 overflow-hidden w-full relative">
  
  <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">

    {/* GROUP 1 */}
    <div className="flex items-center whitespace-nowrap shrink-0">

      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">💼</span>

        <strong className="text-blue-700">
          Career Tip:
        </strong>

        <span>
          Apply only for{" "}
          <span className="text-blue-700 font-semibold">
            one job role
          </span>{" "}
          that best suits your profile and experience.
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">📋</span>

        <strong className="text-blue-700">
          Before Applying:
        </strong>

        <span>
          Carefully review the{" "}
          <span className="text-blue-700 font-semibold">
            job description, eligibility and requirements
          </span>
          .
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">✅</span>

        <strong className="text-green-700">
          Application Tip:
        </strong>

        <span>
          Make sure your{" "}
          <span className="text-green-700 font-semibold">
            resume and information are accurate and up to date
          </span>
          .
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">⚠️</span>

        <strong className="text-orange-700">
          Important:
        </strong>

        <span>
          Please avoid submitting{" "}
          <span className="text-orange-700 font-semibold">
            duplicate applications
          </span>{" "}
          for the same job.
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">🔐</span>

        <strong className="text-purple-700">
          Safety:
        </strong>

        <span>
          Apply only through the{" "}
          <span className="text-purple-700 font-semibold">
            official 7CodeArena career portal
          </span>
          .
        </span>
      </span>

    </div>


    {/* GROUP 2 — EXACT DUPLICATE */}
    <div className="flex items-center whitespace-nowrap shrink-0">

      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">💼</span>

        <strong className="text-blue-700">
          Career Tip:
        </strong>

        <span>
          Apply only for{" "}
          <span className="text-blue-700 font-semibold">
            one job role
          </span>{" "}
          that best suits your profile and experience.
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">📋</span>

        <strong className="text-blue-700">
          Before Applying:
        </strong>

        <span>
          Carefully review the{" "}
          <span className="text-blue-700 font-semibold">
            job description, eligibility and requirements
          </span>
          .
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">✅</span>

        <strong className="text-green-700">
          Application Tip:
        </strong>

        <span>
          Make sure your{" "}
          <span className="text-green-700 font-semibold">
            resume and information are accurate and up to date
          </span>
          .
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">⚠️</span>

        <strong className="text-orange-700">
          Important:
        </strong>

        <span>
          Please avoid submitting{" "}
          <span className="text-orange-700 font-semibold">
            duplicate applications
          </span>{" "}
          for the same job.
        </span>
      </span>


      <span className="mx-6 flex items-center gap-1.5">
        <span className="text-lg">🔐</span>

        <strong className="text-purple-700">
          Safety:
        </strong>

        <span>
          Apply only through the{" "}
          <span className="text-purple-700 font-semibold">
            official 7CodeArena career portal
          </span>
          .
        </span>
      </span>

    </div>

  </div>
</div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center px-6">

        {/* Title */}
        <h1 className="text-4xl font-bold text-gray-800 mt-4 mb-12 text-center">
          Careers at{" "}
          <NavLink
            to="/"
            className="inline-block text-blue-600 transition-transform duration-300 ease-in-out hover:scale-110"
          >
            7CodeArena
          </NavLink>
        </h1>

        {/* Section Title */}
        <h2 className="text-2xl font-semibold text-gray-800 mb-8">
          Job Openings
        </h2>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12">
            <span className="loading loading-spinner loading-lg text-blue-600"></span>

            <p className="text-gray-500 mt-4">
              Loading job openings...
            </p>
          </div>
        )}

        {/* =====================================================
            JOB OPENINGS
        ===================================================== */}

        {!loading && jobs.length > 0 && (
          <div className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">

            {jobs.map((job) => (
              <div
                key={job._id}
                className="
                  bg-white
                  border
                  border-gray-200
                  rounded-2xl
                  p-6
                  shadow-sm
                  hover:shadow-xl
                  hover:-translate-y-1
                  transition-all
                  duration-300
                "
              >

                {/* Top */}
                <div className="flex justify-between items-start gap-4">

                  <div className="flex items-start gap-4">

                    {/* Company Logo */}
                    <div className="w-14 h-14 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden shrink-0">

                      {job.companyLogo ? (
                        <img
                          src={job.companyLogo}
                          alt={job.company}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Briefcase
                          size={26}
                          className="text-blue-600"
                        />
                      )}

                    </div>

                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {job.title}
                      </h3>

                      <p className="text-sm font-medium text-blue-600 mt-1">
                        {job.company}
                      </p>
                    </div>

                  </div>

                  {/* Featured */}
                  {job.isFeatured && (
                    <span className="text-[10px] font-bold bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full whitespace-nowrap">
                      Featured
                    </span>
                  )}

                </div>


                {/* Job Info */}
                <div className="flex flex-wrap gap-3 mt-5">

                  {job.location && (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      <MapPin size={13} />
                      {job.location}
                    </span>
                  )}

                  {job.jobType && (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      <Briefcase size={13} />
                      {job.jobType}
                    </span>
                  )}

                  {job.workMode && (
                    <span className="text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      {job.workMode}
                    </span>
                  )}

                  {job.experience && (
                    <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-50 px-3 py-1.5 rounded-full">
                      <Clock size={13} />
                      {job.experience}
                    </span>
                  )}

                </div>


                {/* Description */}
                {job.description && (
                  <p className="text-sm text-gray-500 mt-5 line-clamp-3">
                    {job.description}
                  </p>
                )}


                {/* Skills */}
                {job.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">

                    {job.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}

                    {job.skills.length > 5 && (
                      <span className="text-xs text-gray-400 px-2 py-1">
                        +{job.skills.length - 5} more
                      </span>
                    )}

                  </div>
                )}


                {/* Bottom */}
                <div className="flex justify-between items-center mt-6 pt-5 border-t border-gray-100">

                  <div>
                    {job.salary?.min || job.salary?.max ? (
                      <p className="text-sm font-semibold text-gray-700">

                        {job.salary?.currency || "INR"}{" "}

                        {job.salary?.min
                          ? Number(job.salary.min).toLocaleString("en-IN")
                          : ""}

                        {job.salary?.min && job.salary?.max
                          ? " - "
                          : ""}

                        {job.salary?.max
                          ? Number(job.salary.max).toLocaleString("en-IN")
                          : ""}

                      </p>
                    ) : (
                      <p className="text-xs text-gray-400">
                        Salary not disclosed
                      </p>
                    )}

                    {job.salary?.period && (
                      <p className="text-[11px] text-gray-400">
                        {job.salary.period}
                      </p>
                    )}
                  </div>


                  <button
                    type="button"
                    onClick={() => handleApply(job)}
                    className="
                      flex
                      items-center
                      gap-2
                      bg-blue-600
                      hover:bg-blue-700
                      text-white
                      px-5
                      py-2.5
                      rounded-lg
                      text-sm
                      font-semibold
                      cursor-pointer
                      transition-all
                      hover:scale-105
                    "
                  >
                    View Job
                    <ArrowRight size={16} />
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}


        {/* =====================================================
            EMPTY STATE
        ===================================================== */}

        {!loading && jobs.length === 0 && (
          <>
            {/* Illustration */}
            <div className="relative mb-8 group">

              <div className="bg-blue-100 p-10 rounded-full shadow-inner">

                <Briefcase
                  size={60}
                  className="
                    text-blue-600
                    mx-auto
                    transition-transform
                    duration-300
                    group-hover:scale-125
                  "
                />

                <Search
                  size={28}
                  className="
                    text-blue-500
                    absolute
                    bottom-8
                    right-8
                    transition-transform
                    duration-300
                    group-hover:scale-125
                  "
                />

              </div>

            </div>


            {/* Message */}
            <p className="text-lg text-gray-700 font-medium mb-2 text-center">
              Sorry, no job openings at the moment.
            </p>

            <p className="text-gray-700 mb-10 text-center max-w-xl">
              We open new roles from time to time. Please check back soon!
            </p>
          </>
        )}


        {/* Equal Opportunity */}
        <div className="text-sm text-gray-700 font-medium text-center max-w-2xl mb-6">
          <span className="inline-block transition-transform duration-300 hover:scale-110">
            7CodeArena
          </span>{" "}
          does not discriminate on the basis of race, gender,
          religion, disability, or any protected status. We are committed to
          building an inclusive and diverse team.
        </div>


        {/* Footer Links */}
        <div className="flex gap-6 font-medium mb-10">

          <a
            href="mailto:careers@7codearena.com"
            className="
              group
              relative
              h-full
              flex
              items-center
              px-1
              cursor-pointer
              transition-all
              after:absolute
              after:left-0
              after:-bottom-1
              after:h-[2px]
              after:w-0
              after:bg-blue-600
              after:transition-all
              after:duration-300
              hover:after:w-full
              text-blue-600
              font-medium
              hover:text-blue-700
            "
          >
            <span className={navText}>
              Contact
            </span>
          </a>

        </div>

      </div>

      {/* Footer */}
      <Footer2 />

    </div>
  );
};

export default JoinTeam;