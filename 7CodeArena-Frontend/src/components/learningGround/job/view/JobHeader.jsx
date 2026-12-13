import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Building2,
  Users,
  Award,
  Globe,
  Wallet,
  Lock,
  ExternalLink,
  Tag,
  ShieldCheck,
} from "lucide-react";

import { TagPill } from "./ViewJobPrimitives";

const JobHeader = ({
  job,
  tags,
  isApplied,
  loadingApplication,
  formatDate,
  getSalary,
  handleApply,
  navigate,
}) => {
  return (
    <>
      {/* BACK */}
      <button
        onClick={() => navigate(-1)}
        className="
          flex
          items-center
          gap-2
          text-sm
          text-gray-500
          cursor-pointer
          hover:text-indigo-600
          transition
          mb-6
        "
      >
        <ArrowLeft size={17} />
        Back
      </button>

      {/* JOB HEADER */}
      <section
        className="
          bg-white
          border
          border-gray-100
          rounded-2xl
          shadow-sm
          p-6
          md:p-8
        "
      >
        <div
          className="
            flex
            flex-col
            md:flex-row
            gap-6
          "
        >
          {/* COMPANY LOGO */}
          <div
            className="
              w-20
              h-20
              rounded-2xl
              border
              border-gray-200
              bg-gray-50
              flex
              items-center
              justify-center
              overflow-hidden
              shrink-0
            "
          >
            {job.companyLogo ? (
              <img
                src={job.companyLogo}
                alt={job.company || "Company"}
                className="
                  w-full
                  h-full
                  object-contain
                  p-2
                "
              />
            ) : (
              <Building2
                size={34}
                className="text-gray-400"
              />
            )}
          </div>

          {/* TITLE AREA */}
          <div className="flex-1">
            <div
              className="
                flex
                flex-col
                lg:flex-row
                lg:items-start
                lg:justify-between
                gap-4
              "
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {job.verified && (
                    <span
                      className="
                        inline-flex
                        items-center
                        gap-1
                        px-2.5
                        py-1
                        rounded-full
                        bg-emerald-50
                        text-emerald-600
                        border
                        border-emerald-100
                        text-xs
                        font-semibold
                      "
                    >
                      <ShieldCheck size={13} />
                      Verified
                    </span>
                  )}

                  {job.featured && (
                    <span
                      className="
                        px-2.5
                        py-1
                        rounded-full
                        bg-yellow-50
                        text-yellow-600
                        border
                        border-yellow-100
                        text-xs
                        font-semibold
                      "
                    >
                      ⭐ Featured
                    </span>
                  )}

                  {job.category && (
                    <span
                      className="
                        px-2.5
                        py-1
                        rounded-full
                        bg-indigo-50
                        text-indigo-600
                        border
                        border-indigo-100
                        text-xs
                        font-semibold
                      "
                    >
                      {job.category}
                    </span>
                  )}
                </div>

                <h1
                  className="
                    text-2xl
                    md:text-4xl
                    font-bold
                    text-gray-800
                  "
                >
                  {job.title}
                </h1>

                <p
                  className="
                    text-indigo-600
                    font-semibold
                    mt-2
                  "
                >
                  {job.company}
                </p>
              </div>

              {/* COMPANY WEBSITE */}
              {job.companyWebsite && (
                <a
                  href={job.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="
                    inline-flex
                    items-center
                    gap-2
                    px-4
                    py-2.5
                    rounded-xl
                    border
                    border-gray-200
                    text-sm
                    font-medium
                    text-gray-600
                    hover:border-indigo-200
                    hover:text-indigo-600
                    transition
                  "
                >
                  <Globe size={16} />
                  Company Website
                  <ExternalLink size={14} />
                </a>
              )}
            </div>

            {/* BASIC INFO */}
            <div
              className="
                flex
                flex-wrap
                gap-x-5
                gap-y-3
                mt-6
                text-sm
                text-gray-500
              "
            >
              <span className="flex items-center gap-1.5">
                <MapPin size={15} />
                {job.location || "Remote"}
              </span>

              <span className="flex items-center gap-1.5">
                <Briefcase size={15} />
                {job.employmentType}
              </span>

              <span className="flex items-center gap-1.5">
                <Globe size={15} />
                {job.workMode}
              </span>

              <span className="flex items-center gap-1.5">
                <Award size={15} />
                {job.experienceLevel}
              </span>

              <span className="flex items-center gap-1.5">
                <Users size={15} />

                {job.openings}{" "}
                {job.openings === 1
                  ? "Opening"
                  : "Openings"}
              </span>
            </div>
          </div>
        </div>

        {/* TAGS */}
        {tags.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-100">
            <div className="flex flex-wrap gap-2">
              {tags.map((tag, index) => (
                <TagPill
                  key={`${tag}-${index}`}
                  variant="purple"
                >
                  <Tag
                    size={12}
                    className="mr-1"
                  />

                  {tag}
                </TagPill>
              ))}
            </div>
          </div>
        )}

        {/* APPLY AREA */}
        <div
          className="
            mt-6
            pt-6
            border-t
            border-gray-100
            flex
            flex-col
            md:flex-row
            md:items-center
            justify-between
            gap-5
          "
        >
          <div>
            <div
              className="
                flex
                items-center
                gap-2
                text-gray-800
                font-bold
                text-lg
              "
            >
              <Wallet
                size={20}
                className="text-indigo-600"
              />

              {getSalary()}
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2">
              <p className="text-xs text-gray-400">
                Deadline:{" "}
                <span className="text-gray-600 font-medium">
                  {formatDate(
                    job.applicationDeadline
                  )}
                </span>
              </p>

              {job.externalApplication && (
                <p className="text-xs text-gray-400">
                  External Application
                </p>
              )}
            </div>
          </div>

          <button
            onClick={handleApply}
            disabled={
              isApplied ||
              loadingApplication ||
              !job.isActive
            }
            className={`
              btn
              border-none
              px-8
              min-w-[170px]

              ${
                isApplied || !job.isActive
                  ? `
                    bg-gray-200
                    text-gray-500
                    cursor-not-allowed
                    hover:bg-gray-200
                  `
                  : `
                    bg-indigo-600
                    hover:bg-indigo-700
                    text-white
                  `
              }
            `}
          >
            {loadingApplication ? (
              <>
                <span
                  className="
                    loading
                    loading-spinner
                    loading-xs
                  "
                />

                Checking...
              </>
            ) : isApplied ? (
              <>
                <Lock size={16} />
                Already Applied
              </>
            ) : !job.isActive ? (
              "Applications Closed"
            ) : job.externalApplication ? (
              <>
                Apply Externally
                <ExternalLink size={16} />
              </>
            ) : (
              "Apply Now"
            )}
          </button>
        </div>
      </section>
    </>
  );
};

export default JobHeader;