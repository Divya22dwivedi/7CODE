import {
  Github,
  Globe,
} from "lucide-react";

const ProfessionalLinks = ({
  formData,
  handleChange,
}) => {
  return (
    <section>

      <h2
        className="
          text-lg
          font-bold
          text-gray-800
          mb-6
        "
      >
        Professional Links
      </h2>

      <div
        className="
          grid
          md:grid-cols-2
          gap-5
        "
      >

        {/* GITHUB */}

        <div>
          <label className="label">
            <span className="label-text font-medium">
              GitHub
            </span>
          </label>

          <div className="relative">

            <Github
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
              type="url"
              name="github"
              value={formData.github}
              onChange={handleChange}
              placeholder="https://github.com/username"
              className="
                input
                input-bordered
                w-full
                pl-10
              "
            />

          </div>
        </div>

        {/* PORTFOLIO */}

        <div className="md:col-span-2">

          <label className="label">
            <span className="label-text font-medium">
              Portfolio Website
            </span>
          </label>

          <div className="relative">

            <Globe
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
              type="url"
              name="portfolio"
              value={formData.portfolio}
              onChange={handleChange}
              placeholder="https://yourportfolio.com"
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

export default ProfessionalLinks;