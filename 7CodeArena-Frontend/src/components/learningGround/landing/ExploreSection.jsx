import { NavLink } from "react-router";
import { useState, useEffect } from "react";
import TypingKeyboard from "./TypingKeyboard";
import BattleArenaFrames from "./DeveloperSectionFrames";
import { SectionFrame } from "./ScrollCanvas";

const ExploreSection = () => {
  const [hoveredCard, setHoveredCard] = useState("left");

  // ==========================================
  // Theme Synchronization (Same as HeroSection)
  // ==========================================
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem("login-theme") === "dark" || 
             document.documentElement.dataset.theme === "dark";
    }
    return false;
  });

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          setIsDark(document.documentElement.dataset.theme === 'dark');
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="explore"
      className={`relative flex w-full min-h-[calc(100dvh-70px)] flex-col items-center justify-center px-4 py-7 sm:px-8 text-center select-none transition-colors ${
        isDark ? "bg-black text-gray-100" : "bg-transparent text-gray-800"
      }`}
      style={{ scrollMarginTop: "70px" }}
    >
      <SectionFrame group="explore" />

      {/* EXPLORE Shadow Text */}
      <span
        className={`pointer-events-none absolute left-1/2 top-1/2 z-0 -translate-x-1/2 -translate-y-1/2 select-none whitespace-nowrap font-noto text-[clamp(4rem,18vw,14rem)] font-black uppercase tracking-[0.12em] sm:tracking-[0.2em] ${
          isDark ? "text-white/5" : "text-black/5"
        }`}
      >
        Explore
      </span>

      {/* 🎯 2-Column Grid Container */}
      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 lg:grid-cols-2 items-center justify-center gap-8 lg:gap-12 px-4">

        {/* ─── LEFT CARD (Explore Card) ─── */}
        <div
          onMouseEnter={() => setHoveredCard("left")}
          className={`developer-card flex w-full max-w-xl mx-auto flex-col items-center rounded-3xl p-6 text-center backdrop-blur-sm transition-all duration-500 sm:rounded-[40px] sm:p-10 border ${
            isDark
              ? "bg-[#0f172a]/90 border-slate-800 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
              : "bg-white/90 border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
          } ${
            hoveredCard === "left"
              ? "opacity-100 shadow-[0_20px_60px_rgba(0,184,163,0.25)] border-[#00b8a3] scale-[1.02]"
              : "opacity-50 hover:opacity-100"
          }`}
        >
          {/* 1. Rocket */}
          <NavLink to="/explore7" className="inline-block transition-transform duration-300 hover:scale-105 active:scale-95 mb-5">
            <div
              className="
                flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-2xl sm:rounded-3xl
                bg-gradient-to-br from-[#00b8a3] to-[#00d1b2]
                shadow-[0_8px_20px_rgba(0,184,163,0.3)]
                cursor-pointer
              "
            >
              <span>
                <span className="text-2xl sm:text-3xl">🚀</span>
              </span>
            </div>
          </NavLink>

          {/* 2. Heading */}
          <h3 className={`mb-5 text-center text-2xl font-bold sm:mb-6 sm:text-3xl font-montserrat ${isDark ? "text-white" : "text-[#1c2b33]"}`}>
            <span 
              className="
                inline-block transform transition-all duration-300 ease-out
                hover:scale-105 active:scale-95
                bg-clip-text text-transparent
                bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
              "
            >
              Ignite Your Experience
            </span>
          </h3>

          {/* 3. Typing keyboard */}
          <div className="w-full max-w-md mt-36 mb-6 flex justify-center">
            <TypingKeyboard autoTypeText="7CodeArena -- Battle Today | Hired Tomorrow     " />
          </div>

          {/* 4. CTA Button */}
          <NavLink
            to="/explore7"
            className="
              group relative select-none cursor-pointer mt-2 p-[1px] inline-flex items-center justify-center
              overflow-hidden shadow-sm rounded-full font-montserrat hover:shadow-xl
              hover:rounded-none transition-all duration-300 ease-out hover:duration-0
              w-[85%] sm:w-auto mx-auto
            "
          >
            <span 
              className="
                absolute inset-[-300%] pointer-events-none
                animate-[spin_4s_linear_infinite] 
                bg-[conic-gradient(from_0deg,transparent_75%,#26ebd3_90%,#00b8a3_95%,#008a7a_100%)]
                group-hover:hidden
              " 
            />

            <span
              className="
                relative inline-flex h-full w-full items-center justify-center rounded-full
                px-6 py-3 md:px-10 md:py-4 text-base font-semibold text-white
                group-hover:rounded-none transition-all duration-300 ease-out hover:duration-0
                bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
                hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]
              "
            >
              <span className="inline-flex items-center gap-2 transform transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-95 z-10">
                <span>Let's Explore</span>
                <span className="inline-block text-white transition-all duration-500 ease-out group-hover:translate-x-2">
                  →
                </span>
              </span>

              <span
                className="
                  absolute left-0 bottom-0 h-[3px] w-0 bg-[#008a7a] brightness-75
                  transition-all duration-300 ease-out
                  group-hover:w-full z-20
                "
              />
            </span>
          </NavLink>
        </div>


        {/* ─── RIGHT CARD (Developer Battle Card) ─── */}
        <div
          onMouseEnter={() => setHoveredCard("right")}
          className={`developer-card flex w-full max-w-xl mx-auto flex-col items-center rounded-3xl p-6 text-center backdrop-blur-sm transition-all duration-500 sm:rounded-[40px] sm:p-10 border ${
            isDark
              ? "bg-[#0f172a]/90 border-slate-800 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
              : "bg-white/90 border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
          } ${
            hoveredCard === "right"
              ? "opacity-100 shadow-[0_20px_60px_rgba(0,184,163,0.25)] border-[#00b8a3] scale-[1.02]"
              : "opacity-50 hover:opacity-100"
          }`}
        >
          <div className="flex gap-3 mb-6 justify-center">
            <span className="px-6 py-2 bg-red-600 text-white rounded-full text-xs font-bold shadow-[0_0_15px_rgba(220,38,38,0.4)] inline-flex items-center gap-2 group">
              <span className="transition-transform duration-300 group-hover:scale-110 inline-block">
                Live Battle Problems
              </span>
              <span
                className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgba(0,255,0,0.7)]"
                aria-hidden="true"
              />
            </span>
          </div>

          <h3 className={`mb-5 text-center text-2xl font-bold sm:mb-6 sm:text-3xl font-montserrat ${isDark ? "text-white" : "text-[#1c2b33]"}`}>
            <span 
              className="
                inline-block transform transition-all duration-300 ease-out
                hover:scale-105 active:scale-95
                bg-clip-text text-transparent
                bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
              "
            >
              Level Up Your Skills
            </span>
          </h3>

          {/* Battle arena frames player */}
          <div className="w-full max-w-md mb-6 flex justify-center">
            <BattleArenaFrames />
          </div>

          {/* Tagline */}
          <p
            data-testid="developer-tagline"
            className={`
              developer-tagline
              w-full max-w-md
              mb-6 text-center
              text-sm sm:text-base
              font-montserrat
              ${isDark ? "text-slate-300" : "text-[#1c2b33]"}
            `}
          >
            Prepare Yourself to Dominate Real Time Arena Battles
          </p>

          <NavLink
            to="/7problem"
            className="
              group relative select-none cursor-pointer p-[1px] inline-flex items-center justify-center
              overflow-hidden shadow-sm rounded-full font-montserrat hover:shadow-xl
              hover:rounded-none transition-all duration-300 ease-out hover:duration-0
              w-[85%] sm:w-auto mx-auto
            "
          >
            <span 
              className="
                absolute inset-[-300%] pointer-events-none
                animate-[spin_4s_linear_infinite] 
                bg-[conic-gradient(from_0deg,transparent_75%,#26ebd3_90%,#00b8a3_95%,#008a7a_100%)]
                group-hover:hidden
              " 
            />

            <span
              className="
                relative inline-flex h-full w-full items-center justify-center rounded-full
                px-6 py-3 md:px-10 md:py-4 text-base font-semibold text-white
                group-hover:rounded-none transition-all duration-300 ease-out hover:duration-0
                bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
                hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]
              "
            >
              <span className="inline-flex items-center gap-2 transform transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-95 z-10">
                <span>Let's Practice</span>
                <span className="inline-block text-white transition-all duration-500 ease-out group-hover:translate-x-2">
                  →
                </span>
              </span>

              <span
                className="
                  absolute left-0 bottom-0 h-[3px] w-0 bg-[#008a7a] brightness-75
                  transition-all duration-300 ease-out
                  group-hover:w-full z-20
                "
              />
            </span>
          </NavLink>
        </div>

      </div>
    </section>
  );
};

ExploreSection.displayName = "ExploreSection";
export default ExploreSection;