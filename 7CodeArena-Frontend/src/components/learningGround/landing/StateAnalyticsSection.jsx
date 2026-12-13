import React, { useEffect, useRef, useState } from "react";
import { IndiaMap } from "@vishalvoid/react-india-map";
import axiosClient from "../../../utils/axiosClient";

/* =========================================================
   INDIA MAP ID → STATE NAME
========================================================= */

const MAP_ID_TO_NAME = {
  "IN-AN": "Andaman and Nicobar",
  "IN-AP": "Andhra Pradesh",
  "IN-AR": "Arunachal Pradesh",
  "IN-AS": "Assam",
  "IN-BR": "Bihar",
  "IN-CH": "Chandigarh",
  "IN-CT": "Chhattisgarh",
  "IN-DN": "Dadra and Nagar Haveli",
  "IN-DL": "Delhi",
  "IN-GA": "Goa",
  "IN-GJ": "Gujarat",
  "IN-HR": "Haryana",
  "IN-HP": "Himachal Pradesh",
  "IN-JK": "Jammu and Kashmir",
  "IN-JH": "Jharkhand",
  "IN-KA": "Karnataka",
  "IN-KL": "Kerala",
  "IN-LA": "Ladakh",
  "IN-LD": "Lakshadweep",
  "IN-MP": "Madhya Pradesh",
  "IN-MH": "Maharashtra",
  "IN-MN": "Manipur",
  "IN-ML": "Meghalaya",
  "IN-MZ": "Mizoram",
  "IN-NL": "Nagaland",
  "IN-OR": "Odisha",
  "IN-PY": "Puducherry",
  "IN-PB": "Punjab",
  "IN-RJ": "Rajasthan",
  "IN-SK": "Sikkim",
  "IN-TN": "Tamil Nadu",
  "IN-TG": "Telangana",
  "IN-TR": "Tripura",
  "IN-UP": "Uttar Pradesh",
  "IN-UT": "Uttarakhand",
  "IN-WB": "West Bengal",
};

/* =========================================================
   MAIN COMPONENT
========================================================= */

export default function StateAnalyticsSection() {
  const [activeState, setActiveState] = useState("India");
  const [totalUsers, setTotalUsers] = useState(0);
  const [stateUsers, setStateUsers] = useState({});
  const [loading, setLoading] = useState(true);
  
  // Naya state round blinking cursor ke liye
  const [dotPos, setDotPos] = useState({ x: 0, y: 0 });
  const [showDot, setShowDot] = useState(false);
  
  const mapRef = useRef(null);

  // ==========================================
  // Theme Synchronization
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

  /* =========================================================
     FETCH USER STATS
  ========================================================= */
  useEffect(() => {
    const fetchStateStats = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get("/user/explore/stats");
        
        setTotalUsers(response.data?.totalUsers || 0);
        setStateUsers(response.data?.stateUsers || {});
      } catch (error) {
        console.error("Failed to fetch state analytics:", error);
        setTotalUsers(0);
        setStateUsers({});
      } finally {
        setLoading(false);
      }
    };

    fetchStateStats();
  }, []);

  /* =========================================================
     MOUSE MOVEMENT & MAP LEAVE DETECTION
  ========================================================= */
  useEffect(() => {
    const handleDocumentMouseMove = (event) => {
      if (!mapRef.current) return;

      const rect = mapRef.current.getBoundingClientRect();
      const mouseX = event.clientX;
      const mouseY = event.clientY;

      const isInsideMap =
        mouseX >= rect.left &&
        mouseX <= rect.right &&
        mouseY >= rect.top &&
        mouseY <= rect.bottom;

      if (isInsideMap) {
        setDotPos({
          x: mouseX - rect.left,
          y: mouseY - rect.top
        });
        setShowDot(true);
      } else {
        setShowDot(false);
        setActiveState((previousState) => {
          if (previousState !== "India") return "India";
          return previousState;
        });
      }
    };

    document.addEventListener("mousemove", handleDocumentMouseMove);
    return () => document.removeEventListener("mousemove", handleDocumentMouseMove);
  }, []);

  /* =========================================================
     HANDLE STATE HOVER
  ========================================================= */
  const handleStateHover = (stateId) => {
    const stateName = MAP_ID_TO_NAME[stateId] || stateId;
    setActiveState(stateName);
  };

  const currentStateName = activeState === "India" ? "All India" : activeState;
  const currentUserCount = activeState === "India" ? totalUsers : stateUsers[activeState] || 0;

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <section
      className={`
        relative py-8 px-4 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center transition-colors duration-500 
        ${isDark ? "bg-black" : "bg-white"}
      `}
    >
      {/* =====================================================
          BACKGROUND TEXT
      ===================================================== */}
      <span
        className={`
          absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[80px] md:text-[180px] font-black select-none pointer-events-none uppercase tracking-[0.25em] z-0 font-noto transition-colors duration-500
          ${isDark ? "text-slate-800/40" : "text-gray-100"}
        `}
      >
        Users
      </span>

      {/* =====================================================
          MAP STYLES
      ===================================================== */}
      <style>{`
        .india-map-wrapper svg {
          display: block !important;
        }

        /* DEFAULT / LIGHT MODE */
        .india-map-wrapper svg path {
          stroke: #ffffff !important;
          stroke-width: 1.2px !important;
          opacity: 1 !important;
          transition: opacity 0.25s ease, stroke-width 0.25s ease, fill 0.25s ease, filter 0.25s ease !important;
        }

        /* DARK MODE BORDER */
        .india-map-wrapper.is-dark svg path {
          stroke: #111827 !important; /* Matches bg-gray-900 border */
        }

        /* DIM OTHER STATES ON MAP HOVER */
        .india-map-wrapper:hover svg path {
          opacity: 0.5 !important;
        }

        /* 
           HIGHLIGHT HOVERED STATE 
           Added specific color override and pulse glow animation 
        */
        @keyframes state-pulse-glow {
          0% { filter: drop-shadow(0px 0px 4px rgba(0, 184, 163, 0.4)); }
          100% { filter: drop-shadow(0px 0px 15px rgba(0, 209, 184, 0.9)); }
        }

        .india-map-wrapper svg path[id]:hover {
          opacity: 1 !important;
          fill: #00b8a3 !important; /* Override with Theme Color */
          stroke: #ffffff !important;
          stroke-width: 2px !important;
          cursor: crosshair !important;
          animation: state-pulse-glow 0.8s infinite alternate ease-in-out !important;
        }

        .india-map-wrapper.is-dark svg path[id]:hover {
          fill: #00d1b8 !important;
          stroke: #111827 !important;
        }

        /* STATE COLORS */
        .india-map-wrapper svg path[id*="JK"], .india-map-wrapper svg path[id*="Jammu"] { fill: #0ea5e9 !important; }
        .india-map-wrapper svg path[id*="LA"], .india-map-wrapper svg path[id*="Ladakh"] { fill: #38bdf8 !important; }
        .india-map-wrapper svg path[id*="HP"], .india-map-wrapper svg path[id*="Himac"] { fill: #6366f1 !important; }
        .india-map-wrapper svg path[id*="UT"], .india-map-wrapper svg path[id*="Uttarand"] { fill: #818cf8 !important; }
        .india-map-wrapper svg path[id*="PB"], .india-map-wrapper svg path[id*="Punja"] { fill: #22c55e !important; }
        .india-map-wrapper svg path[id*="HR"], .india-map-wrapper svg path[id*="Harya"] { fill: #4ade80 !important; }
        .india-map-wrapper svg path[id*="DL"], .india-map-wrapper svg path[id*="Delhi"] { fill: #ec4899 !important; }
        .india-map-wrapper svg path[id*="RJ"], .india-map-wrapper svg path[id*="Raja"] { fill: #f97316 !important; }
        .india-map-wrapper svg path[id*="GJ"], .india-map-wrapper svg path[id*="Guja"] { fill: #eab308 !important; }
        .india-map-wrapper svg path[id*="MH"], .india-map-wrapper svg path[id*="Maha"] { fill: #7c3aed !important; }
        .india-map-wrapper svg path[id*="MP"], .india-map-wrapper svg path[id*="Madhya"] { fill: #f59e0b !important; }
        .india-map-wrapper svg path[id*="CT"], .india-map-wrapper svg path[id*="Chhat"] { fill: #10b981 !important; }
        .india-map-wrapper svg path[id*="KA"], .india-map-wrapper svg path[id*="Karn"] { fill: #1d4ed8 !important; }
        .india-map-wrapper svg path[id*="TG"], .india-map-wrapper svg path[id*="Tela"] { fill: #06b6d4 !important; }
        .india-map-wrapper svg path[id*="AP"], .india-map-wrapper svg path[id*="Andhra"] { fill: #0284c7 !important; }
        
        .india-map-wrapper svg path[id*="TN"], .india-map-wrapper svg path[id*="Tamil"] { fill: #0f172a !important; }
        .india-map-wrapper.is-dark svg path[id*="TN"], .india-map-wrapper.is-dark svg path[id*="Tamil"] { fill: #1e293b !important; }
        
        .india-map-wrapper svg path[id*="KL"], .india-map-wrapper svg path[id*="Kera"] { fill: #059669 !important; }
        .india-map-wrapper svg path[id*="GA"], .india-map-wrapper svg path[id*="Goa"] { fill: #14b8a6 !important; }
        .india-map-wrapper svg path[id*="UP"], .india-map-wrapper svg path[id*="Utta"] { fill: #db2777 !important; }
        .india-map-wrapper svg path[id*="BR"], .india-map-wrapper svg path[id*="Bihar"] { fill: #ea580c !important; }
        .india-map-wrapper svg path[id*="JH"], .india-map-wrapper svg path[id*="Jhark"] { fill: #15803d !important; }
        .india-map-wrapper svg path[id*="OR"], .india-map-wrapper svg path[id*="Odis"] { fill: #d97706 !important; }
        .india-map-wrapper svg path[id*="WB"], .india-map-wrapper svg path[id*="West"] { fill: #be123c !important; }
        .india-map-wrapper svg path[id*="SK"], .india-map-wrapper svg path[id*="Sikkim"] { fill: #a7f3d0 !important; }
        .india-map-wrapper svg path[id*="AS"], .india-map-wrapper svg path[id*="Assam"] { fill: #16a34a !important; }
        .india-map-wrapper svg path[id*="AR"], .india-map-wrapper svg path[id*="Arun"] { fill: #4338ca !important; }
        .india-map-wrapper svg path[id*="MN"], .india-map-wrapper svg path[id*="Mani"] { fill: #a21caf !important; }
        .india-map-wrapper svg path[id*="ML"], .india-map-wrapper svg path[id*="Megh"] { fill: #2563eb !important; }
        .india-map-wrapper svg path[id*="MZ"], .india-map-wrapper svg path[id*="Mizo"] { fill: #b91c1c !important; }
        .india-map-wrapper svg path[id*="NL"], .india-map-wrapper svg path[id*="Naga"] { fill: #84cc16 !important; }
        .india-map-wrapper svg path[id*="TR"], .india-map-wrapper svg path[id*="Tripu"] { fill: #f43f5e !important; }
        .india-map-wrapper svg path[id*="AN"] { fill: #0369a1 !important; }
        .india-map-wrapper svg path[id*="LD"] { fill: #0891b2 !important; }
        .india-map-wrapper svg path[id*="PY"] { fill: #c084fc !important; }
        .india-map-wrapper svg path[id*="CH"] { fill: #94a3b8 !important; }
        .india-map-wrapper svg path[id*="DN"] { fill: #cbd5e1 !important; }
      `}</style>

      {/* =====================================================
          LEFT CONTENT
      ===================================================== */}
      <div className="relative z-10 lg:col-span-5 flex flex-col justify-center h-full pr-4">
        <div className="mb-6">
          <h2
            className={`text-3xl font-black leading-tight transition-colors duration-300 ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            7CodeArena Users{" "}
            <span
              className={`inline-block bg-clip-text text-transparent bg-gradient-to-r transition-colors duration-300 ${
                isDark ? "from-[#00d1b8] to-[#00b8a3]" : "from-[#00b8a3] via-[#00d1b8] to-[#008a7a]"
              }`}
            >
              Across India
            </span>
          </h2>

          <p
            className={`mt-3 text-sm font-medium transition-colors duration-300 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Hover over any state to see the number of registered users. Currently exploring:{" "}
            <span className={`font-bold transition-colors duration-300 ${isDark ? "text-[#00d1b8]" : "text-[#00b8a3]"}`}>
              {currentStateName}
            </span>
          </p>
        </div>

        {/* INFORMATION CARD */}
        <div
          className={`
            p-5 rounded-3xl border shadow-sm transition-all duration-500
            ${isDark 
              ? "bg-gray-900 border-gray-800 shadow-[0_10px_40px_rgba(0,0,0,0.5)]" 
              : "bg-gradient-to-br from-gray-50 via-white to-teal-50 border-gray-100 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
            }
          `}
        >
          <p
            className={`text-[10px] uppercase tracking-[0.2em] font-bold transition-colors duration-300 ${
              isDark ? "text-gray-500" : "text-gray-400"
            }`}
          >
            Regional User Analytics
          </p>

          <h3
            className={`text-2xl font-black mt-2 transition-colors duration-300 ${
              isDark ? "text-white" : "text-gray-900"
            }`}
          >
            Explore the 7CodeArena community
          </h3>

          <p
            className={`text-sm mt-3 leading-relaxed transition-colors duration-300 ${
              isDark ? "text-gray-400" : "text-gray-500"
            }`}
          >
            Move your cursor over any state on the map to explore its registered user count.
          </p>

          <div
            className={`flex items-center gap-2 mt-4 text-xs font-bold transition-colors duration-300 ${
              isDark ? "text-[#00d1b8]" : "text-[#00b8a3]"
            }`}
          >
            <span className={`w-2 h-2 rounded-full animate-pulse ${isDark ? "bg-[#00d1b8]" : "bg-[#00b8a3]"}`} />
            Live regional statistics
          </div>
        </div>
      </div>

      {/* =====================================================
          RIGHT — INDIA MAP
      ===================================================== */}
      <div 
        className={`
          lg:col-span-6 flex items-center justify-center relative w-full min-h-[420px] rounded-3xl pt-3 pr-25 ml-18 border overflow-hidden transition-colors duration-500 cursor-crosshair
          ${isDark ? "bg-gray-900/50 border-gray-800" : "bg-slate-50/50 border-gray-100/80"}
        `}
      >
        {/* REGION METRICS */}
        <div 
          className={`
            absolute top-4 right-4 backdrop-blur-md border p-3 rounded-2xl text-center z-30 min-w-[160px] transition-colors duration-500
            ${isDark ? "bg-gray-800/95 border-gray-700 shadow-black/50" : "bg-white/95 border-gray-100 shadow-xl"}
          `}
        >
          <p 
            className={`text-[10px] uppercase tracking-widest font-bold transition-colors duration-300 ${
              isDark ? "text-gray-500" : "text-gray-400"
            }`}
          >
            Region Metrics
          </p>

          <p 
            className={`text-sm font-black mt-1 transition-colors duration-300 ${
              isDark ? "text-gray-100" : "text-gray-800"
            }`}
          >
            {currentStateName}
          </p>

          <div 
            className={`mt-1 text-2xl font-black text-transparent bg-clip-text font-mono transition-colors duration-300 ${
              isDark ? "bg-gradient-to-r from-[#00d1b8] to-[#00b8a3]" : "bg-gradient-to-r from-[#00b8a3] to-[#008a7a]"
            }`}
          >
            {loading ? "..." : currentUserCount.toLocaleString()}
          </div>

          <p 
            className={`text-[9px] mt-1 transition-colors duration-300 ${
              isDark ? "text-gray-500" : "text-gray-400"
            }`}
          >
            registered users
          </p>
        </div>

        {/* MAP WRAPPER */}
        <div 
          ref={mapRef} 
          className={`relative select-none india-map-wrapper w-full flex items-center justify-center overflow-visible -translate-y-10 ${isDark ? "is-dark" : ""}`} 
        >
          {/* 
              BLINKING ROUND DOT 
              Ye dot wahan appear hoga jahan cursor h jab aap specific state par honge 
          */}
          {showDot && activeState !== "India" && (
            <div 
              className="pointer-events-none absolute z-50 flex items-center justify-center transition-opacity duration-150"
              style={{
                left: dotPos.x,
                top: dotPos.y,
                transform: "translate(-50%, -50%)",
              }}
            >
              <span className={`absolute w-12 h-12 rounded-full animate-ping opacity-60 ${isDark ? "bg-[#00d1b8]" : "bg-[#00b8a3]"}`} />
              <span className={`w-3.5 h-3.5 rounded-full shadow-[0_0_15px_rgba(0,184,163,1)] border-2 ${isDark ? "bg-[#00d1b8] border-gray-900" : "bg-[#00b8a3] border-white"}`} />
            </div>
          )}

          {/* SCALED MAP */}
          <div className="w-full max-w-[480px] origin-center scale-[0.82] overflow-visible">
            <IndiaMap onStateHover={handleStateHover} />
          </div>
        </div>
      </div>
    </section>
  );
}