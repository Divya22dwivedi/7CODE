import Header2 from '../../components/learningGround/Header';
import Footer2 from '../../components/learningGround/Footer';
import { useNavigate } from "react-router";
import { useState, useEffect } from "react";
import {
  Code2,
  Brain,
  Languages,
  Database,
  Network,
  Cpu,
  Layers,
  Globe,
  Puzzle,
  TableProperties,
  Lightbulb,
  GitFork,
  Infinity as InfinityIcon,
  Cloud,
  Binary,
  LineChart,
  BrainCircuit,
  BugPlay,
  ShieldAlert,
  Workflow,
} from "lucide-react";

const SECTIONS = [
  {
    id: "dsa",
    title: "DSA Arena",
    icons: [Code2],
    // High-energy premium coding green
    gradient: "#22c55e, #10b981",
    desc: "Solve complex algorithmic challenges.",
  },
  {
    id: "logic-literacy",
    title: "Logic & Literacy",
    icons: [Puzzle, Brain, Lightbulb, Languages], 
    // Crisp corporate/aptitude blue
    gradient: "#3b82f6, #1d4ed8",
    desc: "Puzzle | Aptitude | Reasoning | English ",
  },
  {
    id: "web",
    title: "Web Development",
    icons: [Globe, ShieldAlert, BugPlay],
    // Cyberpunk neon fuchsia/sunset
    gradient: "#f43f5e, #ec4899",
    desc: "Full Stack | Cyber Security | Testing",
  },
  {
    id: "cs",
    title: "Core CS",
    icons: [Network, Cpu, Layers, Database, TableProperties], 
    // Deep electric sky blue (separates it perfectly from the green above)
    gradient: "#0ea5e9, #0369a1", 
    desc: "CN | OS | OOPS | DBMS | SQL",
  },
  {
    id: "system-design",
    title: "System Design",
    icons: [GitFork, Workflow],
    // Premium structural Indigo-to-Purple
    gradient: "#6366f1, #a855f7", 
    desc: "HLD | LLD | Architect scalable, distributed systems.",
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    icons: [InfinityIcon, Cloud],
    // Infrastructure metrics orange/amber warning tones
    gradient: "#f97316, #eab308",
    desc: "Git, Linux, CI/CD, Docker, and scalable cloud infrastructure.",
  },
  {
    id: "ai",
    title: "AI & Data Science",
    icons: [BrainCircuit, LineChart],
    // Futuristic cyan-to-emerald aurora glow for your single centerpiece card
    gradient: "#06b6d4, #10b981", 
    desc: "Core math, data models, and neural networks.",
  }
];

/* =========================
   🎯 CATEGORY CARD
========================= */
const GradientCategoryCard = ({
  title,
  desc,
  icons = [],
  gradient,
  onClick,
  isDark,
}) => {
  return (
    <div
      onClick={onClick}
      className={`group cursor-pointer p-6 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all duration-300 ease-out hover:scale-[1.04]
        ${isDark 
          ? "bg-gray-900/60 border-gray-800 hover:bg-gray-800/80 hover:border-gray-700" 
          : "bg-white/[0.06] border-white/10 hover:bg-white/[0.12] hover:border-white/20"
        }
      `}
    >
      {/* Icons Wrap */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {icons.map((Icon, index) => (
          <div 
            key={index} 
            className="w-12 h-12 flex items-center justify-center rounded-xl shadow-md animate-fade-in"
            style={{
              background: `linear-gradient(135deg, ${gradient})`,
            }}
          >
            <Icon className="text-white w-6 h-6" />
          </div>
        ))}
      </div>

      {/* Title Layout */}
      <h2 className="text-xl font-bold text-white tracking-tight flex items-center transition-colors duration-300">
        <span className="bg-gradient-to-r from-white to-white group-hover:from-cyan-400 group-hover:to-blue-500 bg-clip-text text-transparent transition-all duration-300 whitespace-nowrap">
          {title}
        </span>
        
        {/* Dynamic Spacer: Expands from 0 width to full width on hover */}
        <div className="w-0 group-hover:w-full transition-all duration-500 ease-in-out" />
        
        {/* Arrow: Sits next to text instantly, slides smoothly with the spacer */}
        <span className="text-white/30 text-lg font-light transition-all duration-300 ease-in-out group-hover:text-cyan-400 pl-2 group-hover:pl-0">
          →
        </span>
      </h2>

      {/* Description Layout */}
      <p className={`text-sm mt-3 font-medium leading-relaxed border-t pt-3 transition-colors duration-300 
        ${isDark ? "text-gray-400 border-gray-800 group-hover:text-gray-300" : "text-white/60 border-white/[0.06] group-hover:text-white/80"}`}
      >
        {desc}
      </p>
    </div>
  );
};

/* =========================
   🧠 MAIN PAGE
========================= */
export default function SevenProblemHome() {
  const navigate = useNavigate();

  // ==========================================
  // Ultra-Robust Theme Synchronization Logic
  // ==========================================
  const checkTheme = () => {
    if (typeof window !== "undefined") {
      return (
        localStorage.getItem("login-theme") === "dark" ||
        document.documentElement.dataset.theme === "dark" ||
        document.documentElement.classList.contains("dark")
      );
    }
    return false;
  };

  const [isDark, setIsDark] = useState(checkTheme);

  useEffect(() => {
    setIsDark(checkTheme()); 

    const observer = new MutationObserver(() => {
      setIsDark(checkTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });

    const handleStorage = () => setIsDark(checkTheme());
    window.addEventListener("storage", handleStorage);

    return () => {
      observer.disconnect();
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  return (
    <div className={`min-h-screen flex flex-col text-white transition-colors duration-500 ${isDark ? "bg-[#0B1120]" : "bg-transparent"}`}>
      {/* HEADER */}
      <Header2 />

      {/* MAIN */}
      <main
        className="flex-grow py-5 px-6 transition-colors duration-500"
        style={{
          background: isDark
            ? "#0B1120"
            : "linear-gradient(135deg, #0f172a 0%, #1e3c72 60%, #2a5298 100%)",
        }}
      >
        <div className="max-w-7xl mx-auto">
          {/* TITLE */}
          <header className="mb-10 text-center relative z-10">
            {/* Ambient Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-cyan-500/10 blur-[120px] pointer-events-none rounded-full" />

            {/* Subtle Category Badge */}
            <span className={`inline-flex items-center mt-2 gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase backdrop-blur-md mb-4 shadow-sm transition-colors duration-300
              ${isDark ? "bg-gray-800/80 border border-gray-700 text-cyan-400" : "bg-white/[0.06] border border-white/10 text-cyan-400"}
            `}>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Engineers Learning Ground
            </span>

            {/* Typography */}
            <h1 className="text-5xl md:text-6xl font-black tracking-tight uppercase">
              7-<span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 bg-clip-text text-transparent">Problem</span> Hub
            </h1>

            <p className={`mt-2 text-base max-w-lg mx-auto font-medium leading-relaxed transition-colors duration-300 ${isDark ? "text-gray-400" : "text-white/60"}`}>
              Select a domain, unpack complex architectures, and master the core fundamentals of Computer Science.
            </p>
          </header>

          {/* GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {SECTIONS.map((section, index) => {
              const totalItems = SECTIONS.length;
              const isLastItem = index === totalItems - 1;
              
              // Logic for handling remainder layouts cleanly:
              let positioningClass = "";

              if (totalItems % 3 === 1 && isLastItem) {
                // Scenario A: 7 items (Remainder 1) -> Force the single leftover item to the middle column
                positioningClass = "lg:col-start-2 col-span-1";
              } else if (totalItems % 3 === 2 && index === totalItems - 2) {
                // Scenario B: 8 items (Remainder 2) -> Ensure the 7th item stays left, and 8th fills the middle naturally
                positioningClass = "lg:col-start-1 col-span-1";
              }

              return (
                <div 
                  key={section.id} 
                  className={positioningClass}
                >
                  <GradientCategoryCard
                    {...section}
                    isDark={isDark}
                    onClick={() => navigate(`/7problem/solve/${section.id}`)}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <Footer2 />
    </div>
  );
}