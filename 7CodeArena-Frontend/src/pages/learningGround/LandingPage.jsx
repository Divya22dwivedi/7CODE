import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";

import Header from "../../components/learningGround/landing/LandingHeader";
import HeroSection from "../../components/learningGround/landing/HeroSection";
import ExploreSection from "../../components/learningGround/landing/ExploreSection";
import BattleSection from "../../components/learningGround/landing/BattleSection";
import StateAnalyticsSection from "../../components/learningGround/landing/StateAnalyticsSection";
import BackToTop from "../../components/learningGround/landing/BackToTop";
import LandingSEO from "../../components/learningGround/landing/LandingSEO";
import MobileWarning from "../../components/learningGround/landing/MobileWarning";
import RecommendSection from "../../components/learningGround/landing/RecommendSection";

import Footer from "../../components/learningGround/Footer";

function LandingPage() {
  const [showWarning, setShowWarning] = useState(false);
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    const isMobileOrTablet = window.matchMedia("(max-width: 1024px)").matches;
    const alreadyShown = localStorage.getItem(
      "7codearena_mobile_warning_shown"
    );

    if (isMobileOrTablet && alreadyShown !== "true") {
      setShowWarning(true);
      localStorage.setItem("7codearena_mobile_warning_shown", "true");
    }
  }, []);

  // Redirect logged-in users
  useEffect(() => {
    if (user) {
      navigate("/explore7", { replace: true });
    }
  }, [user, navigate]);

  if (user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <MobileWarning
        isOpen={showWarning}
        onClose={() => setShowWarning(false)}
      />

      <LandingSEO />

      {/* 🚀 Header ko sticky rakhein taaki yeh hamesha top par rahe */}
      <Header />

      {/* 🚀 Main wrapper jismein koi extra padding ya gap nahi hoga */}
      <main className="flex-grow">
        <HeroSection />
        <ExploreSection />
        <BattleSection />
       

        <section id="insideUs">
          <RecommendSection />
        </section>

        <section id="feedback">
          <StateAnalyticsSection />
        </section>
      </main>

      <BackToTop />
      <Footer />
    </div>
  );
}

export default LandingPage;