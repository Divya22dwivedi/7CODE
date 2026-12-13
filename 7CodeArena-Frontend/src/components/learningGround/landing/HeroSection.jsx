import { NavLink, Link } from 'react-router';
import { useRef, useMemo, useEffect, useState } from 'react';
import Typewriter from "../Typewriter";
import { useBubbleCanvas } from "../../../hooks/useBubbleCanvas";

// 🛑 Extracted into a separate component so it unmounts and completely stops running in Dark Mode
const BubbleLayer = () => {
  const bubbleCanvasRef = useRef(null);
  
  const bubbleGradients = useMemo(() => [
    ["#00f0ff", "#00b8a3"],
    ["#ff6fff", "#ffca00"],
    ["#7f00ff", "#00fff0"],
    ["#ff0080", "#ff80ff"],
    ["#00ff80", "#00ffff"],
    ["#ff4500", "#ffb347"],
    ["#ff1e69", "#87cefa"],
  ], []);

  useBubbleCanvas(bubbleCanvasRef, bubbleGradients);

  return (
    <canvas
      ref={bubbleCanvasRef}
      className="absolute inset-0 z-[1] pointer-events-none w-full h-full"
      style={{ display: "block" }}
    />
  );
};

const HeroSection = () => {
  const containerRef = useRef(null);
  const imageCanvasRef = useRef(null);
  
  // 🚀 Store images permanently in memory so they only load ONCE
  const framesRef = useRef([]);

  // 🚀 State to track when the single-run animation has finished
  const [animationEnded, setAnimationEnded] = useState(false);

  // ==========================================
  // 0. Theme Synchronization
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

  // ==========================================
  // 1. PRELOAD IMAGES (Runs only ONCE in the background)
  // ==========================================
  const TOTAL_FRAMES = 144; 
  const ANIMATION_DURATION_MS = 6000; // 6 seconds to play frames once

  useEffect(() => {
    const loadImages = () => {
      const loadedImages = [];
      for (let i = 1; i <= TOTAL_FRAMES; i++) {
        const img = new Image();
        img.decoding = "async"; // 🚀 PREVENTS UI FREEZING
        const frameNumber = String(i).padStart(4, '0');
        img.src = `/frames/hero2/frame_${frameNumber}.webp`; 
        loadedImages.push(img);
      }
      framesRef.current = loadedImages;
    };

    loadImages();
  }, []);

  // ==========================================
  // 2. Image Sequence Animation (Runs Once & Stops)
  // ==========================================
  useEffect(() => {
    if (!isDark) {
      setAnimationEnded(false); // Reset if switching out of dark mode
      return;
    }

    const canvas = imageCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let animationFrameId;
    let startTime;

    const render = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;

      // Calculate current frame index
      let frameIndex;
      if (elapsed < ANIMATION_DURATION_MS) {
        frameIndex = Math.floor((elapsed / ANIMATION_DURATION_MS) * TOTAL_FRAMES);
      } else {
        // Animation finished: lock on the final frame and stop looping
        frameIndex = TOTAL_FRAMES - 1;
        setAnimationEnded(true); // 🚀 Trigger button entrance
        cancelAnimationFrame(animationFrameId);
        return;
      }
      
      const img = framesRef.current[frameIndex];

      if (img && img.complete && img.width > 0) {
        if (canvas.width !== img.width) {
          canvas.width = img.width;
          canvas.height = img.height;
        }
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => cancelAnimationFrame(animationFrameId);
  }, [isDark]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full min-h-[calc(100dvh-70px)] lg:h-[calc(100dvh-70px)] flex flex-col items-center justify-center overflow-hidden transition-colors duration-500 ${isDark ? "bg-black" : "bg-transparent"}`}
    >
      {/* 🎬 Image Sequence Layer */}
      <canvas
        ref={imageCanvasRef}
        className={`absolute inset-0 z-[0] w-full h-full object-fill pointer-events-none transition-opacity duration-500 ${
          isDark ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* 🔥 Dark Mode Professional CTA (Appears AFTER frames finish & pushed lower) */}
      {isDark && (
        <div 
          className={`absolute inset-0 z-[10] flex flex-col items-center justify-end pb-16 md:pb-30 text-center px-4 transition-all duration-1000 transform ${
            animationEnded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"
          }`}
        >
          <NavLink
            to="/accounts/signup"
            className="group relative inline-flex items-center justify-center p-0.5 overflow-hidden rounded-full font-montserrat shadow-lg hover:shadow-[0_0_30px_rgba(0,240,255,0.5)] transition-all duration-300 w-[90%] sm:w-auto mx-auto"
          >
            <span className="absolute inset-0 bg-gradient-to-r from-[#00f0ff] to-[#7f00ff] rounded-full transition-all duration-300 group-hover:scale-105" />
            <span className="relative px-8 py-4 rounded-full bg-black text-white font-semibold text-base md:text-lg transition-all duration-300 group-hover:bg-opacity-0 flex items-center gap-2">
              <span>Create Account</span>
              <span className="transform transition-transform duration-300 group-hover:translate-x-1">→</span>
            </span>
          </NavLink>
        </div>
      )}

      {/* 🔥 Light Mode Elements */}
      {!isDark && (
        <>
          <BubbleLayer />
        
          <div className="relative w-full max-w-6xl flex justify-center items-center z-[10] px-4 md:px-8">
            <span
              className="absolute mt-8 -top-20 sm:-top-32 md:-top-55 left-1/2 -translate-x-1/2
                         text-[75px] sm:text-[120px] md:text-[250px] font-black text-black/10
                         select-none pointer-events-none uppercase tracking-widest z-[5] font-noto"
            >
              Vision
            </span>
        
            <div
              className="
                relative select-none w-full rounded-[30px] md:rounded-[40px] py-8 px-4 md:py-6 mt-3 text-center
                shadow-[0_15px_40px_rgba(0,0,0,0.3)] md:shadow-[0_20px_50px_rgba(0,0,0,0.5)] z-[10]
                transform -rotate-2 md:-rotate-3 hover:rotate-0 duration-500 transition-all 
                bg-gradient-to-r from-[#fce4ec] via-[#ffffff] to-[#e0f7fa]
                hover:from-[#e0f7fa] hover:via-[#ffffff] hover:to-[#fce4ec]
              "
              style={{ isolation: "isolate" }} 
            >
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold text-[#1c2b33] p-1 mb-4 md:mb-3 tracking-tight font-montserrat flex flex-col md:inline-block items-center justify-center gap-1">
                <span>Step into the{" "}</span>
                <NavLink
                  to="/accounts/signup"
                  className="inline-block hover:scale-110 transition-transform duration-300"
                >
                  <span className="universe-text mt-1 md:mt-0">
                    <Typewriter text="7-Universe" />
                  </span>
                </NavLink>
              </h2>

              <p className="text-[#1c2b33] text-sm sm:text-base md:text-xl lg:text-2.1xl font-medium max-w-2xl mx-auto mb-6 md:mb-5 font-montserrat leading-relaxed md:leading-normal">
                <span className="inline-block transform transition-transform duration-300 ease-out hover:scale-110 active:scale-95 font-bold">
                  7CodeArena
                </span>{" "}
                is the one-stop for developers. Our mission is to help you evolve and land your dream legacy.
                
                <br className="hidden md:block" /> 
                
                <span className="block mt-2 md:inline md:mt-0 font-bold font-montserrat">
                  <span 
                    className="
                      inline-block transform transition-all duration-300 ease-out 
                      hover:scale-110 active:scale-95
                      bg-clip-text text-transparent
                      bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
                      hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]
                    "
                  >
                    Level up your career!
                  </span>
                </span>
              </p>

              <NavLink
                to="/accounts/signup"
                className="
                  group relative select-none cursor-pointer p-[1px] inline-flex items-center justify-center
                  overflow-hidden shadow-sm rounded-full font-montserrat hover:shadow-xl
                  hover:rounded-none transition-all duration-300 ease-out hover:duration-0
                  w-[90%] sm:w-auto mx-auto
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
                    relative inline-flex items-center justify-center text-white text-base md:text-lg font-semibold
                    py-3 px-6 md:py-4 md:px-10 rounded-full w-full h-full
                    group-hover:rounded-none transition-all duration-300 ease-out hover:duration-0
                    bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a]
                    hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]
                  "
                >
                  <span className="inline-flex items-center gap-2 transform transition-transform duration-300 ease-out group-hover:scale-105 group-active:scale-95 z-10">
                    <span>Create Account</span>
                    <span 
                      className="
                        inline-block text-white transition-all duration-500 ease-out
                        group-hover:translate-x-2
                      "
                    >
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
        </>
      )}
    </section>
  );
};

export default HeroSection;