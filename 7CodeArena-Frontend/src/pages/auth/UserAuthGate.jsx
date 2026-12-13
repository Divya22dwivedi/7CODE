import { useEffect, useState  } from "react";
import { useDispatch, useSelector } from "react-redux";
import GlobalShimmer from "../../components/learningGround/shimmerUI/GlobalShimmer";
import { checkAuth } from "../../authSlice";
import LandingPageShimmer from "../../components/learningGround/shimmerUI/LandingPageShimmer";
import ExploreShimmer from "../../components/learningGround/shimmerUI/ExploreShimmer";
import ProblemPageShimmer from "../../components/learningGround/shimmerUI/ProblemPageShimmer";
import DsaHomepageSimmer from "../../components/learningGround/shimmerUI/DsaHomepageSimmer";
import CourseShimmer from "../../components/learningGround/shimmerUI/CourseShimmer";
import PremiumShimmer from "../../components/learningGround/shimmerUI/PremiumShimmer";
import LoginShimmer from "../../components/learningGround/shimmerUI/LoginShimmer";
import SignupShimmer from "../../components/learningGround/shimmerUI/SignupShimmer";
import ForgotPasswordShimmer from "../../components/learningGround/shimmerUI/ForgotPasswordShimmer";
import ResetPasswordShimmer from "../../components/learningGround/shimmerUI/ResetPasswordShimmer";
import JoinTeamShimmer from "../../components/learningGround/shimmerUI/JoinTeamShimmer";
import PrivacyPolicyShimmer from "../../components/learningGround/shimmerUI/PrivacyPolicyShimmer";
import TermsShimmer from "../../components/learningGround/shimmerUI/TermsShimmer";
import StudentsShimmer from "../../components/learningGround/shimmerUI/StudentsShimmer";
import BugBountyShimmer from "../../components/learningGround/shimmerUI/BugBountyShimmer";
import HelpCenterShimmer from "../../components/learningGround/shimmerUI/HelpCenterShimmer";


import ArenaLandingPageShimmer from "../../components/battleArena/shimmerUI/LandingPageShimmer";



export default function UserAuthGate({ children }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
    const [bootstrapped, setBootstrapped] = useState(false);


  // 🚀 run ONLY once before app renders
   useEffect(() => {
    dispatch(checkAuth()).finally(() => {
      setBootstrapped(true);
    });
  }, [dispatch]);

  if (!bootstrapped || loading) {
    if (location.pathname === "/") 
      return <LandingPageShimmer />;
    if (location.pathname === "/explore7") 
      return <ExploreShimmer />;
    if (location.pathname === "/game") 
      return <ArenaLandingPageShimmer />;
    if (location.pathname === "/explore7") 
      return <ExploreShimmer />;
    if (location.pathname === "/7problem") 
      return <ProblemPageShimmer />;
    if (location.pathname === "/7problem/solve/dsa") 
      return <DsaHomepageSimmer />;
    if (location.pathname === "/7course") 
      return <CourseShimmer />;
    if (location.pathname === "/premium") 
      return <PremiumShimmer />;
    if (location.pathname === "/accounts/login") 
      return <LoginShimmer />;
    if (location.pathname === "/accounts/signup") 
      return <SignupShimmer />;
    if (location.pathname === "/accounts/password/forgot") 
      return <ForgotPasswordShimmer />;
    if (location.pathname === "/accounts/password/reset") 
      return <ResetPasswordShimmer />;
    if (location.pathname === "/join/team") 
      return <JoinTeamShimmer />;
    if (location.pathname === "/privacy/policy") 
      return <PrivacyPolicyShimmer />;
    if (location.pathname === "/terms") 
      return <TermsShimmer />;
    if (location.pathname === "/students") 
      return <StudentsShimmer />;
    if (location.pathname === "/bugbounty") 
      return <BugBountyShimmer />;
    if (location.pathname === "/help") 
      return <HelpCenterShimmer />;

    return <GlobalShimmer />;
}

  return children;
}