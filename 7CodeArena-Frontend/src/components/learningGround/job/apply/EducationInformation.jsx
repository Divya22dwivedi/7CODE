import {
  GraduationCap,
} from "lucide-react";

const EducationInformation = ({
  formData,
  handleChange,
  job,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-6">
        <GraduationCap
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
          Education
        </h2>
      </div>

      <div
        className="
          grid
          md:grid-cols-2
          gap-5
        "
      >

        {/* COLLEGE */}

        <div className="md:col-span-2">
          <label className="label">
            <span className="label-text font-medium">
              College / University *
            </span>
          </label>

          <input
            type="text"
            name="college"
            value={formData.college}
            onChange={handleChange}
            placeholder="Enter your college"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* COURSE */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Course *
            </span>
          </label>

          <input
            type="text"
            name="course"
            value={formData.course}
            onChange={handleChange}
            placeholder="B.Tech"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* BRANCH */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Branch *
            </span>
          </label>

          <input
            type="text"
            name="branch"
            value={formData.branch}
            onChange={handleChange}
            placeholder="Computer Science"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* CGPA */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              CGPA *
            </span>
          </label>

          <input
            type="number"
            name="cgpa"
            value={formData.cgpa}
            onChange={handleChange}
            placeholder="8.5"
            min="0"
            max="10"
            step="0.01"
            className="input input-bordered w-full"
            required
          />

          {job.minimumCGPA > 0 && (
            <p className="text-xs text-gray-400 mt-2">
              Minimum required CGPA:{" "}
              <strong>{job.minimumCGPA}</strong>
            </p>
          )}
        </div>

        {/* GRADUATION YEAR */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Graduation Year *
            </span>
          </label>

          <input
            type="number"
            name="graduationYear"
            value={formData.graduationYear}
            onChange={handleChange}
            placeholder="2027"
            className="input input-bordered w-full"
            required
          />
        </div>

      </div>
    </section>
  );
};

export default EducationInformation;