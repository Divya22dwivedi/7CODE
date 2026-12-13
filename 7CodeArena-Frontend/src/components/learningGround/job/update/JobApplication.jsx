import {
  SectionCard,
  Input,
} from "./FormComponents";

export default function JobApplication({
  register,
}) {
  return (
    <SectionCard
      title="Application"
      description="Configure how candidates will apply for this position."
      accent="indigo"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Input
          label="Application Link"
          placeholder="https://company.com/careers/job-id"
          {...register("applyLink")}
        />

        <label
          className="
            min-h-[120px]
            flex
            items-center
            gap-4
            px-5
            rounded-xl
            bg-white/[0.04]
            border
            border-white/10
            cursor-pointer
            hover:bg-white/[0.07]
            transition
          "
        >
          <input
            type="checkbox"
            {...register(
              "externalApplication"
            )}
            className="
              w-5
              h-5
              rounded
              accent-indigo-500
            "
          />

          <div>
            <p className="font-medium text-white">
              External Application
            </p>

            <p className="text-sm text-gray-500 mt-1">
              Candidates will be
              redirected to an external
              application page.
            </p>
          </div>
        </label>
      </div>
    </SectionCard>
  );
}