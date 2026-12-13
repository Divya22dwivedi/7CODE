import {
  ArrowLeft,
  FileText,
  MapPin,
} from "lucide-react";

const ApplyJobHeader = ({
  job,
  jobId,
  navigate,
}) => {
  return (
    <>
      {/* ==================================================
          BACK
      ================================================== */}

      <button
        type="button"
        onClick={() =>
          navigate(`/jobs/${jobId}`)
        }
        className="
          flex
          items-center
          gap-2
          text-sm
          cursor-pointer
          text-gray-500
          hover:text-indigo-600
          mb-6
        "
      >
        <ArrowLeft size={17} />
        Back to View Job
      </button>

      {/* ==================================================
          JOB HEADER
      ================================================== */}

      <div
        className="
          bg-white
          border
          border-gray-100
          rounded-2xl
          shadow-sm
          p-6
          mb-6
        "
      >
        <div className="flex gap-4 items-center">

          <div
            className="
              w-14
              h-14
              rounded-xl
              border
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
                className="w-full h-full object-contain"
              />
            ) : (
              <FileText
                size={24}
                className="text-gray-400"
              />
            )}
          </div>

          <div>
            <h1
              className="
                text-xl
                md:text-2xl
                font-bold
                text-gray-800
              "
            >
              Apply for {job.title}
            </h1>

            <p
              className="
                text-sm
                text-indigo-600
                font-medium
                mt-1
              "
            >
              {job.company || "Company"}
            </p>

            <div
              className="
                flex
                flex-wrap
                gap-3
                mt-2
                text-xs
                text-gray-500
              "
            >
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                {job.location || "Location not specified"}
              </span>

              {job.workMode && (
                <span>
                  {job.workMode}
                </span>
              )}

              {job.jobType && (
                <span>
                  {job.jobType}
                </span>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
};

export default ApplyJobHeader;