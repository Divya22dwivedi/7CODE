import React from "react";
import { motion } from "framer-motion";
import Header2 from "./Header";
import Footer2 from "./Footer";

const Section = ({ title, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
    className="bg-gray-900 rounded-2xl p-6 shadow-lg border border-gray-800
               hover:border-yellow-400 transition-all duration-300 transform hover:scale-105"
  >
    <h2 className="text-xl font-semibold mb-4 text-yellow-400">
      {title}
    </h2>

    <div className="text-gray-300 text-sm leading-relaxed space-y-3">
      {children}
    </div>
  </motion.div>
);

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">

      {/* ================= HEADER ================= */}
      <div className="sticky top-0 z-50 bg-black border-b border-gray-800">
        <Header2 />
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="p-6 md:p-12">

        {/* ================= HERO ================= */}
        <div className="max-w-5xl mx-auto text-center mb-12 bg-gray-900 rounded-3xl p-8 border border-gray-800">
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            7CodeArena Cookie Policy
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Learn how we use cookies and similar technologies to enhance your browsing and coding experience.
          </p>
        </div>


        {/* ================= SECTIONS ================= */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">

          {/* WHAT ARE COOKIES */}
          <Section title="🍪 What Are Cookies?">
            <p>
              Cookies are small text files stored on your device (computer, tablet, or mobile) when you visit a website. They are widely used to make websites work efficiently, as well as to provide reporting information.
            </p>
            <p>
              At 7CodeArena, we use cookies to keep you signed in, remember your preferences, secure your coding sessions, and analyze platform traffic.
            </p>
          </Section>

          {/* HOW WE USE COOKIES */}
          <Section title="🎯 How We Use Cookies">
            <p>
              We utilize cookies and local storage technologies for several core purposes:
            </p>
            <ul className="list-disc ml-5 space-y-1">
              <li>Keeping you authenticated across platform pages</li>
              <li>Remembering your UI preferences (such as dark mode or editor settings)</li>
              <li>Protecting user sessions against unauthorized access</li>
              <li>Analyzing platform performance and usage statistics</li>
              <li>Optimizing the coding environment and compiler speed</li>
            </ul>
          </Section>

          {/* TYPES OF COOKIES WE USE */}
          <Section title="⚙️ Types of Cookies We Use">
            <p className="font-semibold text-white">
              1. Essential / Strictly Necessary Cookies:
            </p>
            <p>
              Required for the platform to function properly (e.g., login tokens, security headers). You cannot disable these in our system settings.
            </p>
            <p className="font-semibold text-white mt-2">
              2. Functional & Preference Cookies:
            </p>
            <p>
              Remember your customized settings, preferred coding languages, and layout choices.
            </p>
            <p className="font-semibold text-white mt-2">
              3. Analytics & Performance Cookies:
            </p>
            <p>
              Help us understand how visitors interact with 7CodeArena by collecting anonymous usage data.
            </p>
          </Section>

          {/* COOKIE CONSENT & USER CONTROL (NEW SECTION) */}
          <Section title="🛡️ Cookie Consent">
            <p>
              When you first visit 7CodeArena, a cookie banner or notice may be displayed to inform you about our tracking practices.
            </p>
            <p>
              By continuing to browse our platform or interacting with our notices, you consent to the deployment of cookies as outlined in this policy.
            </p>
          </Section>

          {/* THIRD-PARTY COOKIES */}
          <Section title="🔗 Third-Party Cookies">
            <p>
              In addition to our own cookies, we may use trusted third-party services (such as authentication providers, cloud hosting analytics, or payment gateways) that may set cookies on your device.
            </p>
            <p>
              These third-party tools are governed by their respective privacy and cookie policies.
            </p>
          </Section>

          {/* MANAGING COOKIES */}
          <Section title="🛠 Managing & Disabling Cookies">
            <p>
              Most web browsers allow you to control cookies through their settings preferences. You can choose to block or delete cookies entirely.
            </p>
            <p>
              Please note that disabling certain essential cookies (like authentication or session tokens) may impact your ability to log in, run code, or use core features of 7CodeArena.
            </p>
          </Section>

          {/* UPDATES TO POLICY */}
          <Section title="🔄 Updates to This Policy">
            <p>
              We may update this Cookie Policy from time to time to reflect changes in technology, data laws, or platform features.
            </p>
            <p>
              We encourage you to check this page periodically to stay informed about our use of cookies.
            </p>
          </Section>

          {/* CONTACT */}
          <Section title="📩 Contact Us">
            <p>
              If you have any questions about our use of cookies or privacy practices, please contact us at:
            </p>
            <p className="text-yellow-400">
              privacy@7codearena.com
            </p>
            <p className="text-gray-400 text-xs mt-1">
              General Support: support@7codearena.com
            </p>
          </Section>

        </div>


        {/* ================= LAST MODIFIED ================= */}
        <div className="flex justify-end mt-6 text-gray-400 text-sm">
          Last modified: October 30, 2026
        </div>

      </div>


      {/* ================= FOOTER ================= */}
      <div className="bg-black border-t border-gray-800">
        <Footer2 />
      </div>

    </div>
  );
}