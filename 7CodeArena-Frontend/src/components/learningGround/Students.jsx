import React from "react";
import { motion } from "framer-motion";
import Header2 from "./Header";
import Footer2 from "./Footer";
import { Users, Gift, Trophy, ShieldCheck, Video, Award, CheckCircle2, BookOpen, Layers, BarChart3, LayoutDashboard, Globe, Cpu, Sparkles, Code2 } from "lucide-react";

const FadeUp = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.4 }}
  >
    {children}
  </motion.div>
);

const FAQItem = ({ q, a }) => (
  <div className="border-b border-gray-800 py-4 last:border-b-0">
    <h3 className="font-semibold text-white">{q}</h3>
    <p className="text-gray-400 text-sm mt-2">
      {a}
    </p>
  </div>
);

export default function StudentPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* =====================================================
          HEADER
          ===================================================== */}
      <div className="sticky top-0 z-[100] bg-black border-b border-gray-800">
        <Header2 />
      </div>


      {/* =====================================================
          MAIN CONTENT
          ===================================================== */}
      <div className="relative">

        <div className="p-6 md:p-12 space-y-16">

          {/* ================= HERO ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto text-center bg-gray-900 border border-gray-800 rounded-3xl p-10 shadow-lg">

              <h1 className="text-3xl md:text-5xl font-bold mb-4">
                7CodeArena Campus Ambassador Program 🚀
              </h1>

              <p className="text-gray-400 max-w-2xl mx-auto mb-6">
                A world-class student leadership initiative inspired by leading global tech and competitive coding platforms. Represent 7CodeArena, drive coding contests, build developer culture, and coordinate secure verified final assessments.
              </p>

              {/* Highlight Badge */}
              <div className="inline-flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/20 px-4 py-2 rounded-xl mb-6">
                <span className="text-yellow-400 font-semibold text-sm">
                  Coding Contests • Global Networking • Tech Mentorship • Verified Final Assessment
                </span>
              </div>

              {/* CTA */}
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <button
                  className="
                    bg-yellow-400
                    text-black
                    px-6
                    py-3
                    rounded-xl
                    font-semibold
                    hover:scale-105
                    transition
                  "
                >
                  Register Now
                </button>

                <button
                  className="
                    border
                    border-gray-700
                    px-6
                    py-3
                    rounded-xl
                    hover:border-yellow-400
                    transition
                  "
                >
                  Ambassador Dashboard
                </button>
              </div>

            </div>
          </FadeUp>


          {/* ================= COMPETITIVE CODING & TECH-GIANT PERKS ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto bg-gray-900 border border-gray-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-yellow-400 flex items-center gap-2">
                <Sparkles size={24} /> Competitive Programming & Global Tech Perks
              </h2>

              <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-300">
                <div className="bg-black/50 p-6 rounded-2xl border border-gray-800">
                  <Code2 className="text-yellow-400 mb-3" size={24} />
                  <h3 className="font-semibold text-white mb-2">Coding Contests & Hackathons</h3>
                  <p className="text-gray-400 text-xs">Drive college-level coding battles, algorithmic contests, and peer-to-peer problem-solving leagues on campus.</p>
                </div>

                <div className="bg-black/50 p-6 rounded-2xl border border-gray-800">
                  <Globe className="text-yellow-400 mb-3" size={24} />
                  <h3 className="font-semibold text-white mb-2">Global Student Network</h3>
                  <p className="text-gray-400 text-xs">Connect with student leaders, changemakers, and competitive programmers worldwide to collaborate and scale up.</p>
                </div>

                <div className="bg-black/50 p-6 rounded-2xl border border-gray-800">
                  <Gift className="text-yellow-400 mb-3" size={24} />
                  <h3 className="font-semibold text-white mb-2">Exclusive Swag & Kits</h3>
                  <p className="text-gray-400 text-xs">Unlock official branded merchandise, developer kits, and leaderboard rewards for top-performing campus leaders.</p>
                </div>
              </div>
            </div>
          </FadeUp>


          {/* ================= MAIN PURPOSE & ELIGIBILITY ================= */}
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            
            {/* Main Purpose */}
            <FadeUp>
              <div className="bg-gray-900 p-8 rounded-3xl border border-gray-800 h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                    <Trophy size={22} /> Main Purpose
                  </h3>
                  <ul className="space-y-3 text-gray-300 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Build an active 7CodeArena student community across colleges.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Help students discover coding challenges, learning resources, and competitive arenas.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Create awareness about certificates, internships, and job placements.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Develop leadership, communication, and event-management skills.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </FadeUp>

            {/* Eligibility */}
            <FadeUp>
              <div className="bg-gray-900 p-8 rounded-3xl border border-gray-800 h-full flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                    <Users size={22} /> Eligibility Criteria
                  </h3>
                  <ul className="space-y-3 text-gray-300 text-sm">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Currently enrolled in a recognized college or university.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Deeply interested in coding, technology, and student communities.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Effective communication and willingness to responsibly represent 7CodeArena.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 size={16} className="text-yellow-400 mt-1 shrink-0" />
                      <span>Strict adherence to code of conduct, rules, and integrity guidelines.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </FadeUp>

          </div>


          {/* ================= WHAT AN AMBASSADOR DOES & ACTIVITIES ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto bg-gray-900 border border-gray-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-yellow-400">
                What a Campus Ambassador Does & Community Activities
              </h2>
              
              <div className="grid md:grid-cols-2 gap-6 text-gray-300 text-sm">
                <div className="space-y-3 bg-black/40 p-6 rounded-2xl border border-gray-800/60">
                  <h4 className="font-semibold text-white text-base mb-2">Core Responsibilities:</h4>
                  <p>• Represent and promote 7CodeArena within the college community.</p>
                  <p>• Introduce students to coding challenges, certificates, and internships.</p>
                  <p>• Organize or support workshops, webinars, and coding battles.</p>
                  <p>• Collect student feedback and communicate campus insights back to the team.</p>
                </div>

                <div className="space-y-3 bg-black/40 p-6 rounded-2xl border border-gray-800/60">
                  <h4 className="font-semibold text-white text-base mb-2">Events & Activities:</h4>
                  <p>• Coding contests, hackathons, and challenge promotions.</p>
                  <p>• Technical workshops and webinars.</p>
                  <p>• Career, internship, and placement awareness sessions.</p>
                  <p>• Peer-learning sessions and platform onboarding campaigns.</p>
                </div>
              </div>
            </div>
          </FadeUp>


          {/* ================= MILESTONE-BASED GROWTH ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto bg-gray-900 border border-gray-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-yellow-400">
                Milestone-Based Growth Path
              </h2>
              
              <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-black/50 p-5 rounded-2xl border border-gray-800">
                  <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">Level 1</span>
                  <h3 className="font-semibold text-white mt-1 mb-2">Campus Ambassador</h3>
                  <p className="text-gray-400 text-xs">Completes onboarding and regular campus promotional activities.</p>
                </div>

                <div className="bg-black/50 p-5 rounded-2xl border border-gray-800">
                  <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">Level 2</span>
                  <h3 className="font-semibold text-white mt-1 mb-2">Senior Ambassador</h3>
                  <p className="text-gray-400 text-xs">Consistently completes tasks and demonstrates strong community engagement.</p>
                </div>

                <div className="bg-black/50 p-5 rounded-2xl border border-gray-800">
                  <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">Level 3</span>
                  <h3 className="font-semibold text-white mt-1 mb-2">Campus Lead</h3>
                  <p className="text-gray-400 text-xs">Takes greater responsibility for major campus initiatives and coordination.</p>
                </div>

                <div className="bg-black/50 p-5 rounded-2xl border border-gray-800">
                  <span className="text-yellow-400 font-bold text-xs uppercase tracking-wider">Level 4</span>
                  <h3 className="font-semibold text-white mt-1 mb-2">Regional Lead</h3>
                  <p className="text-gray-400 text-xs">Supports multiple ambassadors or colleges within an assigned region.</p>
                </div>
              </div>
            </div>
          </FadeUp>


          {/* ================= ADDITIONAL STEP: FINAL OFFLINE ASSESSMENT ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto bg-gradient-to-r from-gray-900 via-gray-900 to-yellow-950/30 border border-yellow-500/20 rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-4">
                <ShieldCheck className="text-yellow-400" size={32} />
                <h2 className="text-2xl font-bold text-white">
                  Additional Responsibility: Final Offline Assessment Coordination
                </h2>
              </div>

              <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                To strengthen identity verification and assessment integrity for high-stakes stages, 7CodeArena includes an offline final-assessment layer coordinated by Ambassadors.
              </p>

              <div className="grid md:grid-cols-3 gap-4 text-sm">
                <div className="bg-black/60 p-4 rounded-xl border border-gray-800">
                  <h4 className="font-semibold text-yellow-400 mb-1">1. Candidate & Venue Setup</h4>
                  <p className="text-gray-400 text-xs">Coordinate venue room setup and verify candidate identity and attendance on-site.</p>
                </div>

                <div className="bg-black/60 p-4 rounded-xl border border-gray-800">
                  <h4 className="font-semibold text-yellow-400 mb-1">2. Physical Supervision</h4>
                  <p className="text-gray-400 text-xs">Ambassador remains physically present to supervise the examination environment securely.</p>
                </div>

                <div className="bg-black/60 p-4 rounded-xl border border-gray-800">
                  <h4 className="font-semibold text-yellow-400 mb-1">3. Live Central Monitoring</h4>
                  <p className="text-gray-400 text-xs">Authorized 7CodeArena team monitors the exam via live camera feed while evaluation remains centralized.</p>
                </div>
              </div>
            </div>
          </FadeUp>


          {/* ================= DASHBOARD & BENEFITS ================= */}
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8">
            
            {/* Dashboard features */}
            <FadeUp>
              <div className="bg-gray-900 p-8 rounded-3xl border border-gray-800 h-full">
                <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                  <LayoutDashboard size={22} /> Dedicated Ambassador Dashboard
                </h3>
                <p className="text-gray-300 text-sm mb-4">
                  Every ambassador gets a specialized dashboard to seamlessly track performance and tools:
                </p>
                <div className="flex flex-wrap gap-2">
                  {["Profile", "Tasks", "Events", "Referrals", "Students", "Points", "Leaderboard", "Rewards", "Certificates", "Notifications", "Exam Assignment"].map((item, idx) => (
                    <span key={idx} className="bg-black/50 border border-gray-800 text-xs px-3 py-1.5 rounded-lg text-gray-300">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Benefits & Recognition */}
            <FadeUp>
              <div className="bg-gray-900 p-8 rounded-3xl border border-gray-800 h-full">
                <h3 className="text-xl font-bold text-yellow-400 mb-4 flex items-center gap-2">
                  <Award size={22} /> Benefits & Recognition
                </h3>
                <ul className="space-y-2 text-gray-300 text-sm">
                  <li>• Verified Campus Ambassador certificate & digital badges.</li>
                  <li>• Letter of Recommendation (LoR) for high-performing ambassadors.</li>
                  <li>• Coding contest perks, global networking, and exclusive swags.</li>
                  <li>• Potential internship and interview opportunities based on performance.</li>
                  <li>• Practical leadership, communication, and event management experience.</li>
                </ul>
              </div>
            </FadeUp>

          </div>


          {/* ================= JOURNEY WORKFLOW ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto bg-gray-900 border border-gray-800 rounded-3xl p-8">
              <h2 className="text-2xl font-bold mb-6 text-yellow-400">
                Complete 7CodeArena Ambassador Journey
              </h2>
              
              <div className="text-xs md:text-sm text-gray-300 space-y-2 bg-black/40 p-6 rounded-2xl border border-gray-800/60 font-mono">
                <p className="text-yellow-400 font-bold">Registration → Verification → Screening → Selection → Onboarding → Campus Ambassador → Learning & Development → Campus Promotion → Community Building → Coding Contests & Engagement → Milestone Growth → Rewards → Final Offline Assessment Coordination → Live Monitoring → Central Evaluation.</p>
              </div>
            </div>
          </FadeUp>


          {/* ================= FAQ ================= */}
          <FadeUp>
            <div className="max-w-5xl mx-auto">

              <h2 className="text-2xl font-bold mb-6 text-yellow-400">
                Frequently Asked Questions
              </h2>

              <div
                className="
                  bg-gray-900
                  rounded-3xl
                  p-8
                  border
                  border-gray-800
                "
              >

                <FAQItem
                  q="How do students join the 7CodeArena Campus Ambassador Program?"
                  a="Students complete registration, college verification, submit profile details, complete required screening activities, and upon selection, receive onboarding instructions and dashboard access."
                />

                <FAQItem
                  q="What activities are expected from a Campus Ambassador?"
                  a="Ambassadors promote 7CodeArena features, organize coding contests, tech workshops, webinars, career awareness sessions, and facilitate onboarding for peer students."
                />

                <FAQItem
                  q="How does milestone growth function?"
                  a="Ambassadors progress from Campus Ambassador to Senior Campus Ambassador, Campus Lead, and Regional Lead based on task consistency, event execution, and community growth metrics."
                />

                <FAQItem
                  q="What is involved in the Final Offline Assessment Coordination?"
                  a="Ambassadors help manage venue setup and candidate verification on-site, providing physical supervision while authorized 7CodeArena team members oversee the exam via live camera monitoring."
                />

              </div>

            </div>
          </FadeUp>

        </div>

      </div>


      {/* =====================================================
          FOOTER
          ===================================================== */}
      <div className="bg-black border-t border-gray-800 relative z-[100]">
        <Footer2 />
      </div>

    </div>
  );
}