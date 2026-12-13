import {
  ExternalLink,
  Instagram,
  Linkedin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const SocialVerification = ({
  formData,
  handleChange,
}) => {
  return (
    <section>

      <div className="flex items-center gap-2 mb-2">

        <ShieldCheck
          size={20}
          className="text-indigo-600"
        />

        <h2 className="text-lg font-bold text-gray-800">
          7CodeArena Community Verification
        </h2>

      </div>

      <p className="text-xs text-gray-500 mb-6">
        Please provide your social details and join our WhatsApp
        channel before submitting your application.
      </p>

      <div className="grid md:grid-cols-2 gap-5">

        {/* INSTAGRAM USERNAME */}

        <div>

          <label className="label">
            <span className="label-text font-medium">
              Instagram Username *
            </span>
          </label>

          <div className="relative">

            <Instagram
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
              name="instagramUsername"
              value={formData.instagramUsername}
              onChange={handleChange}
              placeholder="@yourusername"
              className="
                input
                input-bordered
                w-full
                pl-10
              "
              required
            />

          </div>

          <p className="text-[11px] text-gray-400 mt-2">
            Enter your Instagram username so we can verify your
            connection with the 7CodeArena community.
          </p>

        </div>

        {/* LINKEDIN */}

        <div>

          <label className="label">
            <span className="label-text font-medium">
              LinkedIn Profile *
            </span>
          </label>

          <div className="relative">

            <Linkedin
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
              name="socialLinkedin"
              value={formData.socialLinkedin}
              onChange={handleChange}
              placeholder="https://linkedin.com/in/username"
              className="
                input
                input-bordered
                w-full
                pl-10
              "
              required
            />

          </div>

        </div>

        {/* WHATSAPP */}

        <div className="md:col-span-2">

          <div
            className="
              border
              border-green-200
              bg-green-50
              rounded-xl
              p-5
            "
          >

            <div className="flex items-start gap-3">

              <input
                type="checkbox"
                name="joinedWhatsappChannel"
                checked={formData.joinedWhatsappChannel}
                onChange={handleChange}
                className="checkbox checkbox-success mt-1"
                required
              />

              <div>

                <p className="text-sm font-semibold text-gray-800">
                  I have joined the official 7CodeArena WhatsApp
                  channel *
                </p>

                <p className="text-xs text-gray-500 mt-1 leading-5">
                  I confirm that I have joined the 7CodeArena
                  WhatsApp channel to receive important updates,
                  opportunities, and announcements.
                </p>

                <a
                  href="https://whatsapp.com/channel/0029Vb7WpkRCsU9U6gy4m109/"
                  target="_blank"
                  rel="noreferrer"
                  className="
                    inline-flex
                    items-center
                    gap-1
                    text-xs
                    text-green-700
                    font-semibold
                    mt-3
                    hover:underline
                  "
                >
                  Join WhatsApp Channel
                  <ExternalLink size={12} />
                </a>

              </div>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default SocialVerification;