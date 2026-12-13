import {
  SectionCard,
} from "./FormComponents";

export default function JobVisibility({
  register,
}) {
  return (
    <SectionCard
      title="Job Visibility"
      description="Control how this job appears to candidates."
      accent="yellow"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* FEATURED */}

        <label
          className="
            flex items-center gap-4
            p-5 rounded-xl
            bg-white/[0.04]
            border border-white/10
            cursor-pointer
            hover:bg-white/[0.07]
            transition
          "
        >
          <input
            type="checkbox"
            {...register("featured")}
            className="
              w-5 h-5
              accent-yellow-500
            "
          />

          <div>
            <p className="font-medium">
              ⭐ Featured Job
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Highlight this job.
            </p>
          </div>
        </label>

        {/* VERIFIED */}

        <label
          className="
            flex items-center gap-4
            p-5 rounded-xl
            bg-white/[0.04]
            border border-white/10
            cursor-pointer
            hover:bg-white/[0.07]
            transition
          "
        >
          <input
            type="checkbox"
            {...register("verified")}
            className="
              w-5 h-5
              accent-emerald-500
            "
          />

          <div>
            <p className="font-medium">
              ✓ Verified Job
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Mark this opportunity as
              verified.
            </p>
          </div>
        </label>

        {/* ACTIVE */}

        <label
          className="
            flex items-center gap-4
            p-5 rounded-xl
            bg-white/[0.04]
            border border-white/10
            cursor-pointer
            hover:bg-white/[0.07]
            transition
          "
        >
          <input
            type="checkbox"
            {...register("isActive")}
            className="
              w-5 h-5
              accent-blue-500
            "
          />

          <div>
            <p className="font-medium">
              👁 Active / Visible
            </p>

            <p className="text-xs text-gray-500 mt-1">
              Show this job to candidates.
            </p>
          </div>
        </label>
      </div>
    </SectionCard>
  );
}