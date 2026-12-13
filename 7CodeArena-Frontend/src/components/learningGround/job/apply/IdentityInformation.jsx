import {
  CreditCard,
} from "lucide-react";

const IdentityInformation = ({
  formData,
  handleChange,
  handleAadhaarChange,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-6">
        <CreditCard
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
          Identity Information
        </h2>
      </div>

      <div className="grid md:grid-cols-2 gap-5">

        {/* AADHAAR */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Aadhaar Number *
            </span>
          </label>

          <input
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={formData.aadhaarNumber}
            onChange={handleAadhaarChange}
            placeholder="Enter 12 digit Aadhaar number"
            className="input input-bordered w-full"
            required
          />

          <p className="text-xs text-gray-400 mt-2">
            Enter exactly 12 digits.
          </p>
        </div>

        {/* APPEARING STUDENT */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Are you an appearing student? *
            </span>
          </label>

          <div
            className="
              flex
              items-center
              gap-6
              h-12
            "
          >
            <label
              className="
                flex
                items-center
                gap-2
                cursor-pointer
              "
            >
              <input
                type="radio"
                name="isAppearingStudent"
                value="yes"
                checked={
                  formData.isAppearingStudent === "yes"
                }
                onChange={handleChange}
                className="radio radio-primary"
              />

              <span className="text-sm">
                Yes
              </span>
            </label>

            <label
              className="
                flex
                items-center
                gap-2
                cursor-pointer
              "
            >
              <input
                type="radio"
                name="isAppearingStudent"
                value="no"
                checked={
                  formData.isAppearingStudent === "no"
                }
                onChange={handleChange}
                className="radio radio-primary"
              />

              <span className="text-sm">
                No
              </span>
            </label>
          </div>
        </div>

      </div>
    </section>
  );
};

export default IdentityInformation;