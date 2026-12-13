import {
  Input,
  Select,
  Textarea,
  SectionCard,
} from "./FormComponents";

import {
  COMPANIES,
  EMPLOYMENT_TYPES,
  WORK_MODES,
  EXPERIENCE_LEVELS,
  JOB_CATEGORIES,
} from "./jobConstants";

export default function JobBasicInfo({
  register,
  errors,
}) {
  return (
    <SectionCard
      title="Basic Information"
      description="Add the primary information candidates will see first."
      accent="purple"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Job Title */}

        <Input
          label="Job Title"
          required
          placeholder="e.g. Software Engineer"
          {...register("title")}
          error={errors.title?.message}
        />

        {/* Company */}

        <Select
          label="Company"
          required
          {...register("company")}
          error={errors.company?.message}
        >
          <option value="">
            Select Company
          </option>

          {COMPANIES.map((company) => (
            <option
              key={company}
              value={company}
            >
              {company}
            </option>
          ))}
        </Select>

        {/* Company Logo */}

        <Input
          label="Company Logo URL"
          placeholder="https://..."
          {...register("companyLogo")}
        />

        {/* Company Website */}

        <Input
          label="Company Website"
          placeholder="https://company.com"
          {...register("companyWebsite")}
        />

        {/* Category */}

        <Select
          label="Job Category"
          required
          {...register("category")}
          error={errors.category?.message}
        >
          {JOB_CATEGORIES.map(
            (category) => (
              <option
                key={category}
                value={category}
              >
                {category}
              </option>
            )
          )}
        </Select>

        {/* Employment */}

        <Select
          label="Employment Type"
          {...register("employmentType")}
        >
          {EMPLOYMENT_TYPES.map(
            (type) => (
              <option
                key={type}
                value={type}
              >
                {type}
              </option>
            )
          )}
        </Select>

        {/* Internship + Working Schedule */}

        <div className="md:col-span-2">
          <div
            className="
              rounded-xl
              border border-purple-400/10
              bg-purple-500/5
              p-5
            "
          >
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-purple-300">
                Internship & Working Schedule
              </h3>

              <p className="text-xs text-gray-500 mt-1">
                Specify internship duration and
                normal working schedule for this
                position.
              </p>
            </div>

            <div
              className="
                grid
                grid-cols-1
                sm:grid-cols-2
                gap-5
              "
            >
              <Input
                label="Internship Duration"
                type="number"
                min="0"
                placeholder="e.g. 6"
                hint="Enter the internship duration."
                {...register(
                  "internshipDuration",
                  {
                    valueAsNumber: true,
                  }
                )}
                error={
                  errors.internshipDuration
                    ?.message
                }
              />

              <Select
                label="Duration Unit"
                {...register(
                  "internshipDurationUnit"
                )}
                error={
                  errors
                    .internshipDurationUnit
                    ?.message
                }
              >
                <option value="Months">
                  Months
                </option>

                <option value="Weeks">
                  Weeks
                </option>
              </Select>

              <Input
                label="Working Hours / Day"
                type="number"
                min="1"
                max="24"
                placeholder="e.g. 8"
                hint="Normal working hours per day."
                {...register(
                  "workingHoursPerDay",
                  {
                    valueAsNumber: true,
                  }
                )}
                error={
                  errors.workingHoursPerDay
                    ?.message
                }
              />

              <Input
                label="Working Days / Week"
                type="number"
                min="1"
                max="7"
                placeholder="e.g. 5"
                hint="Normal working days per week."
                {...register(
                  "workingDaysPerWeek",
                  {
                    valueAsNumber: true,
                  }
                )}
                error={
                  errors.workingDaysPerWeek
                    ?.message
                }
              />
            </div>

            {/* Preview */}

            <div
              className="
                mt-5
                rounded-lg
                bg-white/[0.04]
                border border-white/10
                px-4
                py-3
                text-sm
                text-gray-400
              "
            >
              <span className="text-gray-500">
                Working Schedule:
              </span>{" "}
              <span className="text-white font-medium">
                {8} hrs/day • {5} days/week
              </span>
            </div>
          </div>
        </div>

        {/* Work Mode */}

        <Select
          label="Work Mode"
          {...register("workMode")}
        >
          {WORK_MODES.map((mode) => (
            <option
              key={mode}
              value={mode}
            >
              {mode}
            </option>
          ))}
        </Select>

        {/* Location */}

        <Input
          label="Location"
          required
          placeholder="Bangalore, Karnataka"
          {...register("location")}
          error={errors.location?.message}
        />

        {/* Experience */}

        <Select
          label="Experience Level"
          {...register("experienceLevel")}
        >
          {EXPERIENCE_LEVELS.map(
            (level) => (
              <option
                key={level}
                value={level}
              >
                {level}
              </option>
            )
          )}
        </Select>

        {/* Openings */}

        <Input
          label="Number of Openings"
          required
          type="number"
          min="1"
          {...register("openings", {
            valueAsNumber: true,
          })}
          error={errors.openings?.message}
        />

        {/* Deadline */}

        <Input
          label="Application Deadline"
          required
          type="datetime-local"
          {...register(
            "applicationDeadline"
          )}
          error={
            errors.applicationDeadline
              ?.message
          }
        />
      </div>

      {/* Descriptions */}

      <div className="mt-6 space-y-5">
        <Textarea
          label="Company Description"
          hint="Give candidates a short introduction to the company."
          placeholder="Tell candidates about the company, culture, products and mission..."
          {...register(
            "companyDescription"
          )}
        />

        <Textarea
          label="Job Description"
          required
          hint="Explain the role, team, project and what the candidate will work on."
          placeholder="We are looking for a talented Software Engineer who will..."
          {...register("description")}
          error={
            errors.description?.message
          }
          className="min-h-[220px]"
        />
      </div>
    </SectionCard>
  );
}