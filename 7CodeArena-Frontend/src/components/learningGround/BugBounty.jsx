import React from "react";
import { motion } from "framer-motion";
import { Shield, Mail } from "lucide-react";
import Header2 from "./Header";
import Footer2 from "./Footer";

const Section = ({ title, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800 hover:border-yellow-400 transition-all duration-300 transform hover:scale-105"
  >
    <h2 className="text-xl font-semibold mb-4 text-yellow-400">
      {title}
    </h2>

    <div className="text-gray-300 text-sm leading-relaxed space-y-2">
      {children}
    </div>
  </motion.div>
);

export default function BugBountyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* =====================================================
          HEADER
          ===================================================== */}
      <div className="sticky top-0 z-[10000] bg-black border-b border-gray-800">
        <Header2 />
      </div>

      {/* =====================================================
          MAIN CONTENT
          ===================================================== */}
      <div className="relative">

        {/* ================= MAIN PAGE CONTENT ================= */}
        <div className="p-6 md:p-12">

          {/* Hero */}
          <div className="max-w-5xl mx-auto text-center mb-12 bg-gray-900 rounded-3xl p-8 border border-gray-800 shadow-lg">

            <div className="flex justify-center mb-4">
              <Shield className="text-yellow-400 w-12 h-12" />
            </div>

            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              7CodeArena Bug Bounty Program
            </h1>

            <p className="text-gray-300 max-w-2xl mx-auto">
              Help us secure the platform. Report vulnerabilities responsibly
              and earn rewards.
            </p>
          </div>

          {/* Sections */}
          <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">

            {/* Eligibility */}
            <Section title="🎯 Eligibility">
              <ul className="list-disc ml-5 space-y-1">
                <li>Arbitrary Code Execution</li>
                <li>SQL Injection</li>
                <li>Privilege Escalation</li>
                <li>Authentication Bypass</li>
                <li>Permission Model Bypass</li>
                <li>Cross-Site Request Forgery (CSRF)</li>
                <li>Cross-Site Scripting (XSS)</li>
              </ul>
            </Section>

            {/* Known / Excluded Issues */}
            <Section title="⚠️ Known / Excluded Issues">
              <ul className="list-disc ml-5 space-y-1">
                <li>Self-XSS or user-controlled JS</li>
                <li>Rich Text Editor JS execution</li>
                <li>XSS via headers (Referer, Host)</li>
                <li>CDN file uploads</li>
                <li>Non-sensitive cookie issues</li>
                <li>CSRF on login/logout/signup</li>
                <li>Email/SPF/DKIM issues</li>
                <li>User enumeration</li>
                <li>Missing security headers</li>
                <li>Content spoofing pages</li>
                <li>Brute force attacks</li>
              </ul>
            </Section>

            {/* Ineligible */}
            <Section title="🚫 Ineligible Vulnerabilities">
              <ul className="list-disc ml-5 space-y-1">
                <li>Denial of Service (DoS/DDoS)</li>
                <li>Social Engineering / Phishing</li>
                <li>Weak password or rate limits</li>
                <li>Physical access attacks</li>
                <li>OS-level vulnerabilities</li>
                <li>Intentional architecture decisions</li>
              </ul>
            </Section>

            {/* Rules */}
            <Section title="📜 Rules for Participation">
              <ul className="list-disc ml-5 space-y-1">
                <li>Do not access other users’ data</li>
                <li>No destructive testing</li>
                <li>No public disclosure before fix</li>
                <li>Test only owned resources</li>
                <li>No automated scanners</li>
                <li>No social engineering</li>
              </ul>
            </Section>

            {/* Commitment */}
            <Section title="🤝 Our Commitment">
              <ul className="list-disc ml-5 space-y-1">
                <li>We respond quickly</li>
                <li>We keep you updated</li>
                <li>No legal action if rules followed</li>
              </ul>
            </Section>

            {/* Contact */}
            <Section title="📩 Contact">
              <p>Submit reports with:</p>

              <ul className="list-disc ml-5 space-y-1">
                <li>Description</li>
                <li>Steps to reproduce</li>
                <li>Proof of Concept</li>
              </ul>

              <div className="flex items-center gap-2 mt-3 text-yellow-400">
                <Mail size={16} />
                support@7codearena.com
              </div>
            </Section>

          </div>

          {/* Last Modified */}
          <div className="flex justify-end mt-8 text-gray-400 text-sm">
            <span>
              Last modified: {new Date().toLocaleDateString()}
            </span>
          </div>

        </div>

      </div>

      {/* =====================================================
          FOOTER
          ===================================================== */}
      <div className="relative z-[10000] bg-black border-t border-gray-800">
        <Footer2 />
      </div>

    </div>
  );
}