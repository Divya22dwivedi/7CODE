import { NavLink } from "react-router";
import { useState, useEffect } from "react";
import GameLandingPage from "../../../pages/battleArena/LandingPage";
import Typewriter from "../Typewriter";

const BattleSection = () => {
  // ==========================================
  // Theme Synchronization (Same as Hero/Explore)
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
      id="battleArena" 
      className={`battle-section relative select-none py-10 w-full flex items-center justify-center overflow-hidden transition-colors duration-500 ${
        isDark ? "bg-black text-gray-100" : "bg-transparent text-gray-800"
      }`}
    >
      <span
        className={`
          battle-shadow-text
          absolute left-1/2 -translate-x-1/2
          text-[100px] md:text-[200px]
          font-black font-noto
          select-none pointer-events-none
          uppercase tracking-[0.2em]
          z-0
          whitespace-nowrap
          ${isDark ? "text-white/5" : "text-black/10"}
        `}
      >
        BattleA
      </span>

      <div className="relative z-10 w-full max-w-[1400px] flex flex-col lg:flex-row items-center justify-between px-12 gap-8">
        
        {/* LEFT SIDE: Content */}
        <div className="w-full lg:w-[40%] flex flex-col items-start justify-center text-left h-full">
          
          {/* Icon */}
          <div className="w-full flex justify-center lg:justify-center mb-6"> 
            <div
              className="
                w-16 h-16
                bg-gradient-to-br from-[#00b8a3] to-[#00d1b2]
                rounded-2xl
                flex items-center justify-center
                shadow-[0_0_30px_rgba(0,184,163,0.3)]
                transition-transform duration-300
                hover:rotate-12
                group
              "
            >
              <span
                className="
                  text-white text-2xl font-bold inline-block
                  transform transition-transform duration-300 ease-out
                  group-hover:scale-125
                  group-active:scale-95
                "
              >
                &lt;/&gt;
              </span>
            </div>
          </div>
          
          {/* Heading */}
          <h2 className={`battle-heading text-4xl md:text-6xl font-bold mb-6 tracking-tight leading-tight font-montserrat ${isDark ? "text-white" : "text-[#1c2b33]"}`}>
            Enter Into the <br />
            <NavLink
              to="/accounts/login?redirectTo=/game"
              aria-label="Battle Arena"
              className="
                inline-block cursor-pointer
                transform transition-all duration-300 ease-out
                hover:scale-110 active:scale-95
                bg-clip-text text-transparent
                bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
                hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]
              "
            >
              <Typewriter text="Battle/Arena" />
            </NavLink>
          </h2>

          {/* Paragraph */}
          <p className={`battle-text text-lg md:text-xl leading-relaxed mb-16 max-w-md font-montserrat ${isDark ? "text-slate-300" : "text-slate-600"}`}>
            Don't just code,{" "}
            <span
              className={`
                battle-accent-text inline-block font-semibold
                transform transition-transform duration-300 ease-out
                hover:scale-110 active:scale-95
                ${isDark ? "text-white" : "text-[#1c2b33]"}
              `}
            >
              Compete
            </span>
            . Engage with a high-performance battle engine
            designed to test your logic in real-time.
          </p>

          {/* Stats */}
          <div className="flex gap-4 opacity-90 font-montserrat">
            <div className="border-l-2 border-[#00b8a3] pl-4">
              <p
                className={`
                  battle-stat font-bold text-2xl inline-block
                  transform transition-transform duration-300 ease-out
                  hover:scale-110 active:scale-95
                  ${isDark ? "text-white" : "text-[#1c2b33]"}
                `}
              >
                2+
              </p>
              <p className={`text-xs uppercase ${isDark ? "text-gray-400" : "text-gray-500"}`}>Languages</p>
            </div>

            <div className="border-l-2 border-[#00b8a3] pl-4">
              <p
                className={`
                  battle-stat flex items-center gap-2
                  font-bold text-2xl
                  group
                  ${isDark ? "text-white" : "text-[#1c2b33]"}
                `}
              >
                <span
                  className="
                    inline-block
                    transform transition-transform duration-300 ease-out
                    group-hover:scale-110 group-active:scale-95
                  "
                >
                  Live
                </span>
                <span
                  className="
                    w-2.5 h-2.5 rounded-full bg-red-500
                    animate-pulse
                    shadow-[0_0_8px_rgba(255,0,0,0.7)]
                    transform transition-transform duration-300 ease-out
                    group-hover:scale-125 group-active:scale-95
                  "
                  aria-hidden="true"
                />
              </p>
              <p className={`text-xs uppercase ${isDark ? "text-gray-400" : "text-gray-500"}`}>PvP Battles</p>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE: Game Component */}
        <div className="w-full lg:w-2/3 flex justify-center lg:justify-end">
          <div className={`battle-frame relative w-full max-w-[800px] h-[550px] rounded-[40px] border-[6px] shadow-[0_20px_60px_rgba(15,23,42,0.15)] overflow-hidden ${
            isDark ? "border-slate-800 bg-[#0f172a]" : "border-slate-200"
          }`}>
            <div className="absolute inset-0 pointer-events-auto">
               <GameLandingPage /> 
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default BattleSection;