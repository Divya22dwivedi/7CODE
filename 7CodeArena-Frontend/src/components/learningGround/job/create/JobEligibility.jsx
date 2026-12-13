import {
  Controller,
} from "react-hook-form";

import {
  SectionCard,
  Input,
  MultiSelectGrid,
} from "./FormComponents";

import {
  COURSES,
  BRANCHES,
  GRADUATION_BATCHES,
} from "./jobConstants";

export default function JobEligibility({
  control,
  register,
}) {
  return (
    <SectionCard
      title="Eligibility Criteria"
      description="Define academic and candidate eligibility requirements."
      accent="yellow"
    >
      {/* CGPA / AGE */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        <Input
          label="Minimum CGPA"
          type="number"
          step="0.01"
          min="0"
          max="10"
          placeholder="7.0"
          {...register(
            "minimumCGPA",
            {
              valueAsNumber: true,
            }
          )}
        />

        <Input
          label="Minimum Age"
          type="number"
          min="0"
          placeholder="18"
          {...register(
            "minimumAge",
            {
              valueAsNumber: true,
            }
          )}
        />

        <Input
          label="Maximum Age"
          type="number"
          min="0"
          placeholder="100"
          {...register(
            "maximumAge",
            {
              valueAsNumber: true,
            }
          )}
        />
      </div>

      <div className="space-y-8">
        {/* COURSES */}

        <Controller
          name="eligibleCourses"
          control={control}
          render={({ field }) => (
            <MultiSelectGrid
              label="Eligible Courses"
              options={COURSES}
              value={field.value}
              onChange={field.onChange}
              hint="Select all courses from which candidates can apply."
              columns={3}
            />
          )}
        />

        {/* BRANCHES */}

        <div className="border-t border-white/10 pt-7">
          <Controller
            name="eligibleBranches"
            control={control}
            render={({ field }) => (
              <MultiSelectGrid
                label="Eligible Branches"
                options={BRANCHES}
                value={field.value}
                onChange={field.onChange}
                hint="Select the engineering or academic branches eligible for this role."
                columns={3}
              />
            )}
          />
        </div>

        {/* BATCHES */}

        <div className="border-t border-white/10 pt-7">
          <Controller
            name="eligibleBatches"
            control={control}
            render={({ field }) => (
              <MultiSelectGrid
                label="Eligible Graduation Batches"
                options={GRADUATION_BATCHES.map(
                  String
                )}
                value={(
                  field.value || []
                ).map(String)}
                onChange={(values) =>
                  field.onChange(
                    values.map(Number)
                  )
                }
                hint="Select one or more graduation years."
                columns={4}
              />
            )}
          />
        </div>
      </div>
    </SectionCard>
  );
}