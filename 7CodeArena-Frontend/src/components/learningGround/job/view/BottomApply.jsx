import {
  Lock,
  ExternalLink,
} from "lucide-react";

const BottomApply = ({
  job,
  isApplied,
  loadingApplication,
  formatDate,
  handleApply,
}) => {
  return (
    <div
      className="
        mt-8
        bg-white
        border
        border-gray-100
        rounded-2xl
        p-6
        shadow-sm
        flex
        flex-col
        md:flex-row
        items-center
        justify-between
        gap-5
      "
    >
      <div>
        <h3 className="font-bold text-gray-800">
          Interested in this opportunity?
        </h3>

        <p className="text-sm text-gray-400 mt-1">
          Apply before{" "}
          {formatDate(job.applicationDeadline)}
        </p>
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
          px-10
          min-w-[180px]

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
  );
};

export default BottomApply;