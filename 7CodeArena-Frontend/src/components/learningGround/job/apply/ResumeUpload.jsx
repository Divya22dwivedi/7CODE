import {
  FileText,
  Trash2,
  Upload,
} from "lucide-react";

const ResumeUpload = ({
  resume,
  handleResumeChange,
  clearResume,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-6">
        <FileText
          size={20}
          className="text-indigo-600"
        />

        <h2
          className="
            text-lg
            font-bold
            text-gray-800
          "
        >
          Resume
        </h2>
      </div>

      <div
        className="
          border-2
          border-dashed
          border-gray-200
          rounded-xl
          p-6
          text-center
          hover:border-indigo-300
          transition
        "
      >
        <Upload
          size={28}
          className="
            mx-auto
            text-gray-400
            mb-3
          "
        />

        <p
          className="
            text-sm
            font-medium
            text-gray-700
          "
        >
          Upload your resume *
        </p>

        <p
          className="
            text-xs
            text-gray-400
            mt-1
            mb-4
          "
        >
          PDF, DOC or DOCX · Maximum 5 MB
        </p>

        <input
          id="resume"
          type="file"
          accept=".pdf,.doc,.docx,application/pdf"
          onChange={handleResumeChange}
          className="
            file-input
            file-input-bordered
            w-full
            max-w-md
          "
          required
        />

        {resume && (
          <div
            className="
              mt-4
              flex
              items-center
              justify-center
              gap-3
              flex-wrap
            "
          >
            <span
              className="
                text-xs
                text-green-600
              "
            >
              ✓ {resume.name}
            </span>

            <button
              type="button"
              onClick={clearResume}
              className="
                btn
                btn-xs
                btn-error
                btn-outline
              "
            >
              <Trash2 size={12} />
              Clear
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default ResumeUpload;