import {
  MapPin,
  User,
} from "lucide-react";

const PersonalInformation = ({
  formData,
  handleChange,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-6">
        <User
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
          Personal Information
        </h2>
      </div>

      <div
        className="
          grid
          md:grid-cols-2
          gap-5
        "
      >

        {/* FULL NAME */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Full Name *
            </span>
          </label>

          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* EMAIL */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Email *
            </span>
          </label>

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="your@email.com"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* PHONE */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Phone Number *
            </span>
          </label>

          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+91 9876543210"
            className="input input-bordered w-full"
            required
          />
        </div>

        {/* DOB */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              Date of Birth
            </span>
          </label>

          <input
            type="date"
            name="dateOfBirth"
            value={formData.dateOfBirth}
            onChange={handleChange}
            className="input input-bordered w-full"
          />
        </div>

        {/* LOCATION */}

        <div className="md:col-span-2">
          <label className="label">
            <span className="label-text font-medium">
              Current Location
            </span>
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="
                absolute
                left-3
                top-1/2
                -translate-y-1/2
                text-gray-400
              "
            />

            <input
              type="text"
              name="currentLocation"
              value={formData.currentLocation}
              onChange={handleChange}
              placeholder="City, State"
              className="
                input
                input-bordered
                w-full
                pl-10
              "
            />
          </div>
        </div>

      </div>
    </section>
  );
};

export default PersonalInformation;