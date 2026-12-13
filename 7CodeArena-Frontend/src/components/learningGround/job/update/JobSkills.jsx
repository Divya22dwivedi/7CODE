import { Controller } from "react-hook-form";

import {
  SectionCard,
  MultiSelectGrid,
} from "./FormComponents";

import {
  SKILLS,
  TAGS,
} from "./jobConstants";

export default function JobSkills({
  control,
}) {
  return (
    <SectionCard
      title="Skills & Job Tags"
      description="Select all technologies and tags relevant to this job."
      accent="blue"
    >
      <div className="space-y-8">
        <Controller
          name="skills"
          control={control}
          render={({ field }) => (
            <MultiSelectGrid
              label="Required Skills"
              options={SKILLS}
              value={field.value || []}
              onChange={
                field.onChange
              }
              hint="Click on skills to select or deselect them."
              columns={3}
            />
          )}
        />

        <div className="border-t border-white/10 pt-7">
          <Controller
            name="tags"
            control={control}
            render={({ field }) => (
              <MultiSelectGrid
                label="Job Tags"
                options={TAGS}
                value={field.value || []}
                onChange={
                  field.onChange
                }
                hint="Add tags that help candidates discover this job."
                columns={3}
              />
            )}
          />
        </div>
      </div>
    </SectionCard>
  );
}