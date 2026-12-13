import React, { useState, useEffect } from "react";
import { NavLink } from "react-router";
import axiosClient from "../../../utils/axiosClient"; // Adjust path to your axios client if needed

const RecommendSection = () => {
  const [activeTab, setActiveTab] = useState("insights");
  const [recommendationsData, setRecommendationsData] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // Theme Synchronization (Same as ExploreSection)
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
  // Fetch Recommendations from Backend
  // ==========================================
  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const res = await axiosClient.get('/recommendations/getrecommendations');
        const list = res.data?.data || res.data || [];
        setRecommendationsData(list);
      } catch (err) {
        console.error("Failed to fetch recommendation sections:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  // Extract sections by type from backend response
  const insightsRecord = recommendationsData.find(r => r.sectionType === 'insights') || {};
  const partnersRecord = recommendationsData.find(r => r.sectionType === 'partners') || {};
  const accreditationsRecord = recommendationsData.find(r => r.sectionType === 'accreditations') || {};
  const teamRecord = recommendationsData.find(r => r.sectionType === 'team') || {};

  const tabs = [
    { key: "insights", label: "Founder Insights" },
    { key: "partners", label: "Partnerships & Accreditations" },
    { key: "team", label: "Team Recognition & Voices" },
  ];

  return (
    <section className={`py-5 transition-colors duration-500 ${isDark ? "bg-black text-gray-100" : "bg-gray-50 text-gray-800"}`}>
      <div className="max-w-7xl mx-auto px-6">

        {/* Tab Buttons */}
        <div className="flex justify-center space-x-8 mb-4">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`pb-2 border-b-2 cursor-pointer font-bold transition-all ${
                activeTab === tab.key
                  ? "border-[#00b8a3] text-[#00b8a3]"
                  : `border-transparent ${isDark ? "text-gray-500 hover:text-gray-300" : "text-gray-400 hover:text-gray-700"}`
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[400px]">
          {loading ? (
            <div className="text-center py-20 text-xs text-gray-400">Loading ecosystem insights...</div>
          ) : (
            <>
              {/* Founder Insights - LIVE */}
              {activeTab === "insights" && <InsightsView isDark={isDark} data={insightsRecord.founder} />}

              {/* Partners & Certifications - LIVE */}
              {activeTab === "partners" && (
                <PartnersView 
                  isDark={isDark} 
                  partnersList={partnersRecord.partners} 
                  accreditationsList={accreditationsRecord.accreditations} 
                />
              )}

              {/* Team Recognition - LIVE */}
              {activeTab === "team" && <TeamView isDark={isDark} teamMembersList={teamRecord.teamMembers} />}
            </>
          )}
        </div>
      </div>
    </section>
  );
};


// --- Sub-components ---

const PartnersView = ({ isDark, partnersList, accreditationsList }) => {
  const [hoveredSection, setHoveredSection] = useState("upper");

  // Fallback defaults if backend list is empty
  const partners = partnersList?.length ? partnersList : [1, 2, 3, 4];
  const accreditations = accreditationsList?.length ? accreditationsList : [];

  return (
    <div className="space-y-10">
      
      {/* =========================================================
          UPPER SECTION: Strategic & Ecosystem Partners
      ========================================================= */}
      <div
        onMouseEnter={() => setHoveredSection("upper")}
        className={`developer-card flex w-full flex-col rounded-3xl p-6 backdrop-blur-sm transition-all duration-500 sm:rounded-[40px] sm:p-10 border ${
          isDark
            ? "bg-[#0f172a]/90 border-slate-800 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
            : "bg-white/90 border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        } ${
          hoveredSection === "upper"
            ? "opacity-100 shadow-[0_20px_60px_rgba(0,184,163,0.25)] border-[#00b8a3] scale-[1.01]"
            : "opacity-50 hover:opacity-100"
        }`}
      >
        <div className="text-center max-w-lg mx-auto mb-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00b8a3] bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full">
            Collaborations & Ecosystem
          </span>
          <p className={`text-xs md:text-sm mt-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            Empowering developer growth through future-ready industry alliances.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {partners.map((partner, i) => (
            <div
              key={partner._id || i}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl border border-dashed transition-colors duration-200 group ${
                isDark ? "border-gray-800 bg-gray-800/40 hover:bg-teal-950/20" : "border-gray-200 bg-gray-50/50 hover:bg-teal-50/30"
              }`}
            >
              <div className={`w-12 h-12 rounded-full mb-3 flex items-center justify-center group-hover:scale-105 transition-transform duration-200 overflow-hidden ${
                isDark ? "bg-gray-800 text-gray-500" : "bg-gray-200/70 text-gray-400"
              }`}>
                {partner.logoUrl ? (
                  <img src={partner.logoUrl} alt={partner.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-bold text-xs">Logo</span>
                )}
              </div>
              <span className={`text-xs font-bold ${isDark ? "text-gray-200" : "text-gray-700"}`}>
                {partner.name || "Partnering Soon"}
              </span>
              <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                {partner.category || "Ecosystem Ally"}
              </span>
            </div>
          ))}
        </div>
      </div>


      {/* =========================================================
          LOWER SECTION: Official Accreditations & Certificates
      ========================================================= */}
      <div
        onMouseEnter={() => setHoveredSection("lower")}
        className={`developer-card flex w-full flex-col rounded-3xl p-6 backdrop-blur-sm transition-all duration-500 sm:rounded-[40px] sm:p-10 border ${
          isDark
            ? "bg-[#0f172a]/90 border-slate-800 shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
            : "bg-white/90 border-slate-200 shadow-[0_10px_40px_rgba(15,23,42,0.08)]"
        } ${
          hoveredSection === "lower"
            ? "opacity-100 shadow-[0_20px_60px_rgba(0,184,163,0.25)] border-[#00b8a3] scale-[1.01]"
            : "opacity-50 hover:opacity-100"
        }`}
      >
        <div className="text-center max-w-lg mx-auto mb-8">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00b8a3] bg-teal-50 dark:bg-teal-950/60 px-3 py-1 rounded-full">
            Legal & Government Recognition
          </span>
          <p className={`text-xs md:text-sm mt-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
            7CodeArena Private Limited is officially registered, recognized, and compliant.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {accreditations.map((item, idx) => (
            <div key={item._id || idx} className={`p-5 rounded-2xl border shadow-xs flex flex-col justify-between hover:shadow-md transition-all ${
              isDark ? "bg-gray-800/40 border-gray-800" : "bg-gradient-to-b from-gray-50 to-white border-gray-200"
            }`}>
              <div>
                <div className={`h-32 w-full rounded-xl overflow-hidden mb-4 border relative ${
                  isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"
                }`}>
                  <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover opacity-90 hover:opacity-100 transition-opacity"
                  />
                  <span className="absolute bottom-2 right-2 bg-black/60 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                    Watermarked
                  </span>
                </div>
                <span className="inline-block px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/60 text-[#00b8a3] text-[10px] font-bold mb-1.5">
                  {item.badgeText}
                </span>
                <p className={`font-extrabold text-sm tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>{item.title}</p>
                <p className={`text-xs mt-1 leading-relaxed ${isDark ? "text-gray-400" : "text-gray-500"}`}>
                  {item.description}
                </p>
              </div>
              <div className={`mt-4 pt-3 border-t flex items-center justify-between text-[11px] font-medium ${
                isDark ? "border-gray-800 text-gray-500" : "border-gray-100 text-gray-400"
              }`}>
                <span>{item.statusText || "Status: Active"}</span>
                <span className="text-[#00b8a3] font-bold">{item.verificationBadge || "Verified"}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};


const InsightsView = ({ isDark, data }) => {
  const founder = data || {
    name: "Saket Kumar (SKy)",
    role: "Founder & CEO",
    tagline: "7CodeArena",
    image: "/founder.png",
    examBadge: { exam: "NIMCET 2023", rank: "AIR 399" },
    socials: {
      instagram: "https://www.instagram.com/im_sa_ket/",
      linkedin: "https://www.linkedin.com/in/saket-sky/",
      email: "mailto:ceo@7codearena.com",
      topmate: "https://topmate.io/ceo_7codearena/"
    },
    visions: [
      {
        icon: "🚀",
        title: "A Global Developer Ecosystem",
        description: "Building 7CodeArena where learning, competitive coding, esports-style battles, and career opportunities come together."
      },
      {
        icon: "⚔️",
        title: "Making Coding Competitive",
        description: "Transforming problem-solving through real-time competition, skill, strategy, rankings, and rewards."
      },
      {
        icon: "🌐",
        title: "From Skills to Opportunities",
        description: "Connecting developers with opportunities through verified skills, talent discovery, and global recruitment."
      }
    ]
  };

  return (
    <section className={`rounded-3xl border shadow-sm overflow-hidden transition-colors duration-300 ${
      isDark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-100"
    }`}>
      <div className="grid md:grid-cols-2 items-center">

        {/* LEFT — FOUNDER PROFILE + SOCIAL */}
        <div className={`relative flex flex-col justify-between p-5 md:p-7 min-h-[520px] ${
          isDark ? "bg-gray-900" : "bg-gradient-to-br from-gray-50 via-white to-teal-50/40"
        }`}>

          <div className="absolute top-4 left-6 w-24 h-24 bg-teal-200/20 dark:bg-teal-500/10 rounded-full blur-2xl" />
          <div className="absolute bottom-16 right-6 w-28 h-28 bg-blue-200/20 dark:bg-blue-500/10 rounded-full blur-2xl" />

          <div className="flex flex-col items-center w-full relative z-10">
            <div className="relative w-full max-w-[270px]">
              <div className={`relative aspect-square rounded-2xl overflow-hidden shadow-lg border ${
                isDark ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-white"
              }`}>
                <img
                  src={founder.image || "/founder.png"}
                  alt={founder.name}
                  className="w-full h-full object-cover"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent py-4 px-2">
                  <p className="text-white text-base font-bold">{founder.role || "Founder & CEO"}</p>
                  <p className="text-white/80 text-xs mt-0.5">{founder.tagline || "7CodeArena"}</p>
                </div>
              </div>

              <div className={`absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-xl shadow-md border px-4 py-2 whitespace-nowrap ${
                isDark ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-100 text-gray-800"
              }`}>
                <p className="text-[10px] text-gray-400 font-medium text-center">{founder.examBadge?.exam || "NIMCET 2023"}</p>
                <p className="text-xs font-black text-center">{founder.examBadge?.rank || "AIR 399"}</p>
              </div>
            </div>

            <div className="relative mt-9 flex flex-col items-center w-full">
              <p className="text-[11px] uppercase tracking-[0.18em] font-bold text-gray-400">Connect with the Founder</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Follow the journey of 7CodeArena</p>

              <div className="flex items-center gap-2.5 mt-3">
                {founder.socials?.instagram && (
                  <a href={founder.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={`w-9 h-9 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/instagram.webp" alt="Instagram" className={`w-4 h-4 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
                {founder.socials?.linkedin && (
                  <a href={founder.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={`w-9 h-9 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/linkedin.svg" alt="LinkedIn" className={`w-4 h-4 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
                {founder.socials?.email && (
                  <a href={founder.socials.email} aria-label="Email" className={`w-9 h-9 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-sm hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/mail.png" alt="Email" className={`w-4 h-4 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className={`mt-8 pt-4 border-t w-full flex items-center justify-start text-xs font-medium relative z-10 ${
            isDark ? "border-gray-800 text-gray-400" : "border-gray-200/60 text-gray-500"
          }`}>
            <div className="flex items-center select-none gap-1.5">
              <span>Made with</span>
              <span className="relative flex items-center justify-center transform transition-all duration-300 hover:scale-120 active:scale-95 group cursor-default">
                <span className="text-sm text-red-500 animate-pulse drop-shadow-sm">❤️</span>
                <span className="absolute text-[7px] font-bold opacity-7 uppercase tracking-tighter select-none pointer-events-none">nk</span>
              </span>
              <span>Developed by</span>
              <span className="font-extrabold tracking-tight transform transition-all duration-300 ease-out hover:scale-105 active:scale-95 bg-clip-text text-transparent bg-gradient-to-r from-[#00b8a3] via-teal-500 to-emerald-600 cursor-pointer">
                SKy
              </span>
            </div>
          </div>

        </div>

        {/* RIGHT — FOUNDER VISION */}
        <div className="p-6 md:p-7">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-7 h-[2px] bg-[#00b8a3]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#00b8a3]">Founder’s Vision</span>
          </div>

          <h2 className={`text-2xl md:text-3xl font-black tracking-tight leading-tight ${isDark ? "text-white" : "text-gray-900"}`}>
            Building the future of
            <span className="text-[#00b8a3]"> developer ecosystems.</span>
          </h2>

          <div className="mt-3 flex flex-wrap gap-1.5">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"}`}>Founder & CEO</span>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"}`}>NIMCET 2023 • AIR 399</span>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100 text-gray-700"}`}>NIT Kurukshetra • Former MCA Student</span>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold ${isDark ? "bg-teal-950/60 text-teal-400" : "bg-teal-50 text-[#008f80]"}`}>Seed-Funded Startup</span>
          </div>

          <div className="mt-5 space-y-3.5">
            {founder.visions?.map((vision, idx) => (
              <div key={idx} className="flex gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center text-sm">
                  {vision.icon || "🚀"}
                </div>
                <div>
                  <h3 className={`text-sm font-bold mb-0.5 ${isDark ? "text-white" : "text-gray-900"}`}>{vision.title}</h3>
                  <p className={`text-xs md:text-sm leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}>{vision.description}</p>
                </div>
              </div>
            ))}

            {/* Book a Call */}
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-sm">📅</div>
              <div>
                <a href={founder.socials?.topmate || "https://topmate.io/ceo_7codearena/"} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-2 w-fit">
                  <h3 className={`text-sm font-bold mb-0.5 group-hover:text-[#00b8a3] transition-colors duration-200 ${isDark ? "text-white" : "text-gray-900"}`}>
                    Book a Call with Me!
                  </h3>
                  <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold tracking-wide transition-colors duration-200 mb-0.5 ${
                    isDark ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500 group-hover:bg-teal-50 group-hover:text-[#00b8a3]"
                  }`}>
                    topmate
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </span>
                </a>
                <p className={`text-xs md:text-sm leading-relaxed ${isDark ? "text-gray-400" : "text-gray-600"}`}>
                  Let's Discuss about Startup Ideas, Career, Funding & Partnerships.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};


const TeamView = ({ isDark, teamMembersList }) => {
  const teamMembers = teamMembersList?.length ? teamMembersList : [
    {
      id: 1,
      name: "Team Member Name",
      position: "Lead Software Developer",
      employmentType: "Full-Time",
      period: "Jan 2024 - Present",
      image: "/team-1.png",
      feedback: "“Building scalable systems and robust architecture at 7CodeArena has been an incredible journey of innovation and growth.”",
      socials: { github: "https://github.com/", instagram: "https://www.instagram.com/", linkedin: "https://www.linkedin.com/", email: "mailto:dev@7codearena.com" }
    }
  ];

  return (
    <div className={`p-8 rounded-3xl border shadow-sm transition-colors duration-300 ${isDark ? "bg-gray-900 border-gray-800" : "bg-white border-gray-100"}`}>
      <div className="text-center max-w-lg mx-auto mb-10">
        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#00b8a3] bg-teal-50 dark:bg-teal-950/50 px-3 py-1 rounded-full">
          People & Culture
        </span>
        <p className={`text-xs md:text-sm mt-3 ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Meet the minds driving excellence and innovation at 7CodeArena Private Limited.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8 mb-12">
        {teamMembers.map((member, idx) => (
          <div
            key={member._id || member.id || idx}
            className={`p-6 rounded-3xl border shadow-xs flex flex-col justify-between hover:shadow-md hover:border-[#00b8a3]/40 transition-all duration-300 relative group ${
              isDark ? "bg-gray-800/40 border-gray-800" : "bg-gradient-to-b from-gray-50/70 to-white border-gray-200"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-14 h-14 rounded-2xl overflow-hidden border shadow-sm flex-shrink-0 ${
                    isDark ? "bg-gray-800 border-gray-700" : "bg-gray-200 border-white"
                  }`}>
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80";
                      }}
                    />
                  </div>
                  <div>
                    <p className={`font-extrabold text-sm tracking-tight ${isDark ? "text-white" : "text-gray-900"}`}>{member.name}</p>
                    <p className="text-[#00b8a3] text-xs font-bold mt-0.5">{member.position}</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-0.5">7CodeArena Private Limited</p>
                  </div>
                </div>
              </div>

              <div className={`flex items-center justify-between px-3 py-1.5 rounded-xl mb-4 text-[11px] ${
                isDark ? "bg-gray-800 text-gray-300" : "bg-gray-100/70"
              }`}>
                <span className={`font-bold px-2 py-0.5 rounded-md text-[10px] ${
                  member.employmentType === "Full-Time" 
                    ? "bg-teal-50 dark:bg-teal-950/60 text-[#00b8a3]" 
                    : "bg-orange-50 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400"
                }`}>
                  {member.employmentType}
                </span>
                <span className="text-gray-500 dark:text-gray-400 font-medium text-[10px]">📅 {member.period}</span>
              </div>

              <div className={`relative p-4 rounded-2xl border shadow-2xs mb-6 ${
                isDark ? "bg-gray-800/60 border-gray-700 text-gray-300" : "bg-white border-gray-100 text-gray-600"
              }`}>
                <span className="text-2xl text-[#00b8a3]/30 font-serif absolute -top-2 left-3 select-none">“</span>
                <p className="text-xs md:text-sm italic leading-relaxed relative z-10">{member.feedback}</p>
              </div>
            </div>

            <div className={`pt-4 border-t flex items-center justify-between ${isDark ? "border-gray-800" : "border-gray-100"}`}>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Connect</span>
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                {member.socials?.github && (
                  <a href={member.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className={`w-8 h-8 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <svg className={`w-3.5 h-3.5 ${isDark ? "fill-gray-300" : "fill-gray-700"}`} viewBox="0 0 24 24">
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                    </svg>
                  </a>
                )}
                {member.socials?.instagram && (
                  <a href={member.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={`w-8 h-8 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/instagram.webp" alt="Instagram" className={`w-3.5 h-3.5 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
                {member.socials?.linkedin && (
                  <a href={member.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className={`w-8 h-8 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/linkedin.svg" alt="LinkedIn" className={`w-3.5 h-3.5 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
                {member.socials?.email && (
                  <a href={member.socials.email} aria-label="Email" className={`w-8 h-8 rounded-full border flex items-center justify-center hover:border-[#00b8a3] hover:shadow-xs hover:-translate-y-0.5 transition-all duration-200 ${isDark ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-white"}`}>
                    <img src="/mail.png" alt="Email" className={`w-3.5 h-3.5 object-contain ${isDark ? "invert" : ""}`} />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={`mt-12 pt-8 border-t flex flex-col items-center justify-center text-center ${isDark ? "border-gray-800" : "border-gray-100"}`}>
        <p className={`text-xs mb-4 font-medium ${isDark ? "text-gray-400" : "text-gray-500"}`}>
          Interested in building the future of developer ecosystems with us?
        </p>

        <NavLink
          to="/join/team"
          className="group relative select-none cursor-pointer p-[1px] inline-flex items-center justify-center overflow-hidden shadow-sm rounded-full font-montserrat hover:shadow-xl hover:rounded-none transition-all duration-300 ease-out hover:duration-0"
        >
          <span className="absolute inset-[-300%] pointer-events-none animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_75%,#26ebd3_90%,#00b8a3_95%,#008a7a_100%)] group-hover:hidden" />
          <span className="relative inline-flex items-center justify-center text-white text-base md:text-lg font-semibold py-3 px-8 md:py-4 md:px-10 rounded-full w-full h-full group-hover:rounded-none transition-all duration-300 ease-out hover:duration-0 bg-gradient-to-r from-[#00b8a3] via-[#00d1b8] to-[#008a7a] hover:from-[#008a7a] hover:via-[#00d1b8] hover:to-[#00b8a3]">
            <span className="inline-flex items-center gap-1 transform transition-transform duration-300 ease-out group-hover:scale-110 group-active:scale-95 z-10">
              <span>Join Our Team</span>
              <span className="inline-block text-white transition-all duration-500 ease-out group-hover:translate-x-[calc(1.5rem-4px)]">→</span>
            </span>
            <span className="absolute left-0 bottom-0 h-[3px] w-0 bg-[#008a7a] brightness-75 transition-all duration-300 ease-out group-hover:w-full z-20" />
          </span>
        </NavLink>
      </div>

    </div>
  );
};

export default RecommendSection;