import {
  ShieldCheck,
} from "lucide-react";

const EligibilityCode = ({
  job,
  formData,
  handleChange,
}) => {
  if (job.minimumBattleArenaLevel <= 0) {
    return null;
  }

  return (
    <>
      <div className="divider my-8" />

      <section>
        <div
          className="
            bg-indigo-50
            border
            border-indigo-100
            rounded-xl
            p-5
          "
        >

          <div className="flex items-center gap-2">
            <ShieldCheck
              size={20}
              className="text-indigo-600"
            />

            <h3 className="font-bold text-indigo-800">
              Battle Arena Eligibility
            </h3>
          </div>

          <p className="text-xs text-indigo-600 mt-2">
            This job requires Battle Arena Level{" "}
            <strong>
              {job.minimumBattleArenaLevel}
            </strong>
            .
          </p>

          <div className="mt-4">

            <label className="label">
              <span className="label-text font-medium text-indigo-800">
                Eligibility Code{" "}
                <span className="text-gray-400">
                  (Optional)
                </span>
              </span>
            </label>

            <input
              type="text"
              name="eligibilityCode"
              value={formData.eligibilityCode}
              onChange={handleChange}
              placeholder="Enter eligibility code if you have one"
              className="
                input
                input-bordered
                w-full
                bg-white
              "
            />

            <p className="text-xs text-indigo-500 mt-2">
              A valid eligibility code may allow you to apply
              without meeting the Battle Arena level requirement.
            </p>

          </div>

        </div>
      </section>
    </>
  );
};

export default EligibilityCode;