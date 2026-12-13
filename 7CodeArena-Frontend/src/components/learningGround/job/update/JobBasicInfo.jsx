import {
  SectionCard,
  Input,
  Select,
  Textarea,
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
      description="Update the primary information candidates will see first."
      accent="purple"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Input
          label="Job Title"
          required
          placeholder="e.g. Software Engineer"
          {...register("title")}
          error={errors.title?.message}
        />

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

        <Input
          label="Company Logo URL"
          placeholder="https://..."
          {...register("companyLogo")}
        />

        <Input
          label="Company Website"
          placeholder="https://company.com"
          {...register("companyWebsite")}
        />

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

        <Input
          label="Internship Duration"
          type="number"
          min="0"
          placeholder="e.g. 6"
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
        >
          <option value="Weeks">
            Weeks
          </option>

          <option value="Months">
            Months
          </option>
        </Select>

        <Input
          label="Working Hours / Day"
          type="number"
          min="1"
          max="24"
          placeholder="e.g. 8"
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

        <Input
          label="Location"
          required
          placeholder="Bangalore, Karnataka"
          {...register("location")}
          error={errors.location?.message}
        />

        <Select
          label="Experience Level"
          {...register(
            "experienceLevel"
          )}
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