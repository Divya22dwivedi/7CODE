import {
  Routes,
  Route,
  Navigate,
} from "react-router";

import {
  loginWithGoogle,
  loginWithGithub,
  loginWithInstagram,
  loginWithSnapchat,
  loginWithFacebook,
  loginWithDiscord,
} from "../authSlice";

import AdminRoomManager from "../pages/battleArena/AdminRoomManager";
import AdminShopManager from "../pages/battleArena/AdminShopManager";

import AdminBundleManager from "../pages/battleArena/AdminBundleManager";
import AdminActionManager from "../pages/battleArena/AdminActionManager";
import AdminAchievementManager from "../pages/battleArena/AdminAchievementManager";

// --- Learning Ground ---
import Signup from "../pages/learningGround/Signup";
import Login from "../pages/learningGround/Login";
import Forgotpassword from "../pages/learningGround/Forgotpassword";
import Resetpassword from "../pages/learningGround/Resetpassword";
import LandingPage from "../pages/learningGround/LandingPage";

import Explore from "../components/learningGround/Explore";
import ProtectedRoute from "../components/learningGround/ProtectedRoute";
import Resume from "../components/learningGround/Resume";
import Jobs from "../components/learningGround/Jobs";
import Course from "../components/learningGround/Course";
import TrainingGround from "../components/learningGround/TrainingGround";

import Certify from "../components/learningGround/Certify";
import CertifyTestRunner from "../pages/learningGround/CertifyTestRunner";
import CertifyResult from "../pages/learningGround/CertifyResult";
import CertificateVerify from "../pages/learningGround/CertificateVerify";
import MyCertificates from "../pages/learningGround/MyCertificates";
import CertifyAdminPanel from "../pages/learningGround/CertifyAdminPanel";
import AdminCertifyCreate from "../pages/learningGround/AdminCertifyCreate";
import AdminCertifyUpdateList from "../pages/learningGround/AdminCertifyUpdateList";
import AdminCertifyEdit from "../pages/learningGround/AdminCertifyEdit";
import AdminCertifyDelete from "../pages/learningGround/AdminCertifyDelete";
import AdminCertifyCertificates from "../pages/learningGround/AdminCertifyCertificates";
import AdminCertifyAttempts from "../pages/learningGround/AdminCertifyAttempts";
import AdminCertifyTrackQuestions from "../pages/learningGround/AdminCertifyTrackQuestions";

import SevenProblemHome from "../pages/learningGround/7ProblemHome";
import SolvePage from "../pages/learningGround/SolvePage";

import MCQAdminPanel from "../pages/learningGround/MCQAdminPanel";
import AdminRecommendManager from "../pages/learningGround/AdminRecommendManager";
import AdminHelpCenterManager from "../pages/learningGround/AdminHelpCenterManager";


import AdminCreateMCQProblem from "../components/learningGround/AdminCreateMCQProblem";
import AdminUpdateMCQProblem from "../components/learningGround/AdminUpdateMCQProblem";
import AdminDeleteMCQProblem from "../components/learningGround/AdminDeleteMCQProblem";
import AdminUpdateMCQ from "../components/learningGround/AdminUpdateMCQ";

import Premium from "../components/learningGround/Premium";

import AdminPanel from "../pages/learningGround/AdminPanel";
import JobAdminPanel from "../pages/learningGround/JobAdminPanel";

import AdminCreateProblem from "../components/learningGround/AdminCreateProblem";
import AdminUpdateProblem from "../components/learningGround/AdminUpdateProblem";
import AdminDeleteProblem from "../components/learningGround/AdminDeleteProblem";
import AdminUpdate from "../components/learningGround/AdminUpdate";
import AdminVideo from "../components/learningGround/AdminVideo";
import AdminVideoUpload from "../components/learningGround/AdminVideoUpload";

import AdminCreateJobs from "../components/learningGround/AdminCreateJob";
import AdminUpdateJobListings from "../components/learningGround/AdminUpdateJobListings";
import AdminUpdateJobs from "../components/learningGround/AdminUpdateJob";
import AdminDeleteJobs from "../components/learningGround/AdminDeleteJob";

import ViewJob from "../components/learningGround/ViewJob";
import ApplyJob from "../components/learningGround/ApplyJob";

import ProblemPage from "../pages/learningGround/DSAProblemPage";

import UserProfile from "../components/learningGround/UserProfile";
import EditProfileLayout from "../components/learningGround/EditProfileLayout";
import BasicInfo from "../components/learningGround/BasicInfo";
import Account from "../components/learningGround/Account";
import Privacy from "../components/learningGround/Privacy";
import Notifications from "../components/learningGround/Notifications";

import JoinTeam from "../pages/learningGround/JoinTeam";
import BugBounty from "../components/learningGround/BugBounty";
import Terms from "../components/learningGround/Terms";
import PrivacyPolicy from "../components/learningGround/PrivacyPolicy";
import RefundPolicy from "../components/learningGround/RefundPolicy";
import CookiePolicy from "../components/learningGround/CookiePolicy";

import Students from "../components/learningGround/Students";
import PageNotFound from "../components/learningGround/PageNotFound";

import HelpCenter from "../components/learningGround/HelpCenter";
import HelpCategory from "../components/learningGround/HelpCategory";
import HelpArticlePage from "../components/learningGround/HelpArticlePage";

import AdminCourseManager from "../pages/learningGround/AdminCourseManager";
import SuperAdminManager from "../pages/learningGround/SuperAdminManager";


// --- OAuth ---
import OAuthCallback from "../pages/auth/OAuthCallback";

// --- Battle Arena ---
import BattleArenaShell from "../pages/battleArena/BattleArenaShell";

export default function AppRoutes({ location }) {
  return (
    <Routes location={location}>

      {/* =====================================================
          BATTLE ARENA
      ====================================================== */}

      <Route
        path="/game"
        element={<BattleArenaShell />}
      />


      {/* =====================================================
          PROTECTED LEARNING GROUND ROUTES
      ====================================================== */}

      <Route element={<ProtectedRoute />}>
        <Route
          path="/7jobs"
          element={<Jobs />}
        />

        <Route
          path="/profile"
          element={<EditProfileLayout />}
        >
          <Route
            index
            element={
              <Navigate
                to="basicinfo"
                replace
              />
            }
          />

          <Route
            path="basicinfo"
            element={<BasicInfo />}
          />

          <Route
            path="account"
            element={<Account />}
          />

          <Route
            path="privacy"
            element={<Privacy />}
          />

          <Route
            path="notifications"
            element={<Notifications />}
          />
        </Route>

        <Route
          path="/certify/test/:attemptId"
          element={<CertifyTestRunner />}
        />

        <Route
          path="/certify/result/:attemptId"
          element={<CertifyResult />}
        />

        <Route
          path="/certify/my-certificates"
          element={<MyCertificates />}
        />
      </Route>


      {/* =====================================================
          MISC
      ====================================================== */}

      <Route
        path="*"
        element={<PageNotFound />}
      />

      <Route
        path="/"
        element={<LandingPage />}
      />

      <Route
        path="/join/team"
        element={<JoinTeam />}
      />

      <Route
        path="/bugbounty"
        element={<BugBounty />}
      />

      <Route
        path="/terms"
        element={<Terms />}
      />

      <Route
        path="/privacy/policy"
        element={<PrivacyPolicy />}
      />

      <Route
        path="/refund/policy"
        element={<RefundPolicy />}
      />

      <Route
        path="/cookie/policy"
        element={<CookiePolicy />}
      />

      <Route
        path="/students"
        element={<Students />}
      />


      {/* =====================================================
          HELP CENTER
      ====================================================== */}

      <Route
        path="/help"
        element={<HelpCenter />}
      />

      <Route
        path="/help/category/:category"
        element={<HelpCategory />}
      />

      <Route
        path="/help/:slug"
        element={<HelpArticlePage />}
      />


      {/* =====================================================
          OAUTH CALLBACKS
      ====================================================== */}

      <Route
        path="/auth/google/callback"
        element={
          <OAuthCallback
            provider="Google"
            loginThunk={loginWithGoogle}
          />
        }
      />

      <Route
        path="/auth/github/callback"
        element={
          <OAuthCallback
            provider="GitHub"
            loginThunk={loginWithGithub}
          />
        }
      />

      <Route
        path="/auth/instagram/callback"
        element={
          <OAuthCallback
            provider="Instagram"
            loginThunk={loginWithInstagram}
          />
        }
      />

      <Route
        path="/auth/snapchat/callback"
        element={
          <OAuthCallback
            provider="Snapchat"
            loginThunk={loginWithSnapchat}
          />
        }
      />

      <Route
        path="/auth/facebook/callback"
        element={
          <OAuthCallback
            provider="Facebook"
            loginThunk={loginWithFacebook}
          />
        }
      />

      <Route
        path="/auth/discord/callback"
        element={
          <OAuthCallback
            provider="Discord"
            loginThunk={loginWithDiscord}
          />
        }
      />


      {/* =====================================================
          EXPLORE / PROBLEMS / RESUME / COURSES
      ====================================================== */}

      <Route
        path="/explore7"
        element={<Explore />}
      />

      <Route
        path="/7problem"
        element={<SevenProblemHome />}
      />

      <Route
        path="/7problem/solve/:categoryId"
        element={<SolvePage />}
      />

      <Route
        path="/7resume"
        element={<Resume />}
      />

      <Route
        path="/7course"
        element={<Course />}
      />

      <Route
        path="/training"
        element={<TrainingGround />}
      />

      <Route
        path="/certify"
        element={<Certify />}
      />

      <Route
        path="/certify/verify/:certificateId"
        element={<CertificateVerify />}
      />

      <Route
        path="/certify/certificate/:certificateId"
        element={<CertificateVerify />}
      />

      <Route
        path="/premium"
        element={<Premium />}
      />


      {/* =====================================================
          ACCOUNT
      ====================================================== */}

      <Route
        path="/accounts/signup"
        element={<Signup isModal={false} />}
      />

      <Route
        path="/accounts/login"
        element={<Login isModal={false} />}
      />

      <Route
        path="/accounts/password/forgot"
        element={<Forgotpassword />}
      />

      <Route
        path="/accounts/password/reset/:token"
        element={<Resetpassword />}
      />


      {/* =====================================================
          ADMIN
      ====================================================== */}

      <Route
        path="/admin/panel"
        element={<AdminPanel />}
      />

      <Route
        path="/admin/jobpanel"
        element={<JobAdminPanel />}
      />

      {/* Problems */}
      <Route
        path="/admin/create/problem"
        element={<AdminCreateProblem />}
      />

      <Route
        path="/admin/update/problem/:problemId"
        element={<AdminUpdateProblem />}
      />

      <Route
        path="/admin/delete/problem"
        element={<AdminDeleteProblem />}
      />

      <Route
        path="/admin/uploadanddelete/video"
        element={<AdminVideo />}
      />

      {/* Jobs */}
      <Route
        path="/admin/create/jobs"
        element={<AdminCreateJobs />}
      />

      <Route
        path="/admin/update/jobs"
        element={<AdminUpdateJobListings />}
      />

      <Route
        path="/admin/update/job/:jobId"
        element={<AdminUpdateJobs />}
      />

      <Route
        path="/admin/delete/jobs"
        element={<AdminDeleteJobs />}
      />

      <Route
        path="/jobs/:jobId"
        element={<ViewJob />}
      />

      <Route
        path="/jobs/:jobId/apply"
        element={<ApplyJob />}
      />

      {/* General admin */}
      <Route
        path="/admin/update"
        element={<AdminUpdate />}
      />

      <Route
        path="/admin/video/upload/:problemId"
        element={<AdminVideoUpload />}
      />

      {/* Battle admin */}
      <Route
        path="/admin/rooms"
        element={<AdminRoomManager />}
      />

      <Route
        path="/admin/shop"
        element={<AdminShopManager />}
      />

      <Route
        path="/admin/bundles"
        element={<AdminBundleManager />}
      />

      <Route
        path="/admin/actions"
        element={<AdminActionManager />}
      />

      <Route
        path="/admin/achievements"
        element={<AdminAchievementManager />}
      />

      <Route
        path="/admin/courses"
        element={<AdminCourseManager />}
      />

      <Route
        path="/admin/super-admin"
        element={<SuperAdminManager />}
      />

      {/* MCQ admin */}
      <Route
        path="/admin/mcqPanel"
        element={<MCQAdminPanel />}
      />

      <Route
        path="/admin/create/mcqProblem"
        element={<AdminCreateMCQProblem />}
      />

      <Route
        path="/admin/update/mcqProblem"
        element={<AdminUpdateMCQ />}
      />

      <Route
        path="/admin/update/mcqProblem/:mcqId"
        element={<AdminUpdateMCQProblem />}
      />

      <Route
        path="/admin/delete/mcqProblem"
        element={<AdminDeleteMCQProblem />}
      />

      {/* Recommend admin */}
      <Route
        path="/admin/recommend"
        element={<AdminRecommendManager />}
      />

      {/* Help Center admin */}
      <Route
        path="/admin/help/center"
        element={<AdminHelpCenterManager />}
      />

      {/* Certify admin */}
      <Route
        path="/admin/certify"
        element={<CertifyAdminPanel />}
      />
      <Route
        path="/admin/certify/create"
        element={<AdminCertifyCreate />}
      />
      <Route
        path="/admin/certify/update"
        element={<AdminCertifyUpdateList />}
      />
      <Route
        path="/admin/certify/update/:trackId"
        element={<AdminCertifyEdit />}
      />
      <Route
        path="/admin/certify/manage"
        element={<AdminCertifyDelete />}
      />
      <Route
        path="/admin/certify/certificates"
        element={<AdminCertifyCertificates />}
      />
      <Route
        path="/admin/certify/attempts"
        element={<AdminCertifyAttempts />}
      />
      <Route
        path="/admin/certify/questions"
        element={<AdminCertifyTrackQuestions />}
      />
      <Route
        path="/admin/certify/tracks/:trackId/questions"
        element={<AdminCertifyTrackQuestions />}
      />


      {/* =====================================================
          PROBLEM & USER
      ====================================================== */}

      <Route
        path="/problem/:problemId"
        element={<ProblemPage />}
      />

      <Route
        path="/user/:username"
        element={<UserProfile />}
      />

    </Routes>
  );
}