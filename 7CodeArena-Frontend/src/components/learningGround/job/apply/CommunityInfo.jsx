import {
  Briefcase,
  ExternalLink,
  Instagram,
  Linkedin,
  MessageCircle,
} from "lucide-react";

const CommunityInfo = () => {
  return (
    <section>

      <div
        className="
          bg-gradient-to-br
          from-indigo-50
          to-purple-50
          border
          border-indigo-100
          rounded-2xl
          p-6
        "
      >

        <div className="flex items-start gap-4">

          <div
            className="
              w-11
              h-11
              rounded-xl
              bg-indigo-600
              text-white
              flex
              items-center
              justify-center
              shrink-0
            "
          >
            <Briefcase size={21} />
          </div>

          <div className="flex-1">

            <h2 className="text-lg font-bold text-gray-800">
              Know More About 7CodeArena
            </h2>

            <p className="text-sm text-gray-600 mt-2 leading-6">
              Stay connected with 7CodeArena to get updates about
              coding challenges, jobs, learning opportunities,
              competitions, career guidance, and other community
              activities.
            </p>

            <div className="mt-5 grid md:grid-cols-3 gap-3">

              {/* INSTAGRAM */}

              <a
                href="https://www.instagram.com/im_sa_ket/"
                target="_blank"
                rel="noreferrer"
                className="
                  flex
                  items-center
                  gap-3
                  p-3
                  bg-white
                  rounded-xl
                  border
                  border-gray-100
                  hover:border-pink-300
                  hover:shadow-sm
                  transition
                "
              >
                <Instagram
                  size={19}
                  className="text-pink-500"
                />

                <div>
                  <p className="text-xs font-bold text-gray-700">
                    Instagram
                  </p>

                  <p className="text-[10px] text-gray-400">
                    Follow us
                  </p>
                </div>

                <ExternalLink
                  size={13}
                  className="ml-auto text-gray-400"
                />
              </a>

              {/* LINKEDIN */}

              <a
                href="https://www.linkedin.com/in/saket-sky/"
                target="_blank"
                rel="noreferrer"
                className="
                  flex
                  items-center
                  gap-3
                  p-3
                  bg-white
                  rounded-xl
                  border
                  border-gray-100
                  hover:border-blue-300
                  hover:shadow-sm
                  transition
                "
              >
                <Linkedin
                  size={19}
                  className="text-blue-600"
                />

                <div>
                  <p className="text-xs font-bold text-gray-700">
                    LinkedIn
                  </p>

                  <p className="text-[10px] text-gray-400">
                    Connect with us
                  </p>
                </div>

                <ExternalLink
                  size={13}
                  className="ml-auto text-gray-400"
                />
              </a>

              {/* WHATSAPP */}

              <a
                href="https://whatsapp.com/channel/0029Vb7WpkRCsU9U6gy4m109/"
                target="_blank"
                rel="noreferrer"
                className="
                  flex
                  items-center
                  gap-3
                  p-3
                  bg-white
                  rounded-xl
                  border
                  border-gray-100
                  hover:border-green-300
                  hover:shadow-sm
                  transition
                "
              >
                <MessageCircle
                  size={19}
                  className="text-green-600"
                />

                <div>
                  <p className="text-xs font-bold text-gray-700">
                    WhatsApp Channel
                  </p>

                  <p className="text-[10px] text-gray-400">
                    Join our channel
                  </p>
                </div>

                <ExternalLink
                  size={13}
                  className="ml-auto text-gray-400"
                />
              </a>

            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default CommunityInfo;